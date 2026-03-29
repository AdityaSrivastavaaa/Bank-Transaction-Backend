const transactionModel = require("../models/transaction.model")
const ledgerModel = require("../models/ledger.model")
const accountModel = require("../models/account.model")
const emailService = require("../services/email.service")
const mongoose = require("mongoose")

/**
 * CREATE TRANSACTION (USER → USER)
 */
async function createTransaction(req, res) {
  const session = await mongoose.startSession()

  try {
    const { fromAccount, toAccount, amount, idempotencyKey } = req.body || {}

    // ✅ 1. Validation
    if (!fromAccount || !toAccount || !amount || !idempotencyKey) {
      return res.status(400).json({
        message: "fromAccount, toAccount, amount and idempotencyKey are required",
      })
    }

    if (amount <= 0) {
      return res.status(400).json({
        message: "Amount must be greater than 0",
      })
    }

    // ✅ 2. Idempotency check
    const existingTx = await transactionModel.findOne({ idempotencyKey })

    if (existingTx) {
      return res.status(200).json({
        message: "Transaction already processed",
        transaction: existingTx,
      })
    }

    // ✅ 3. Fetch accounts
    const [fromUserAccount, toUserAccount] = await Promise.all([
      accountModel.findById(fromAccount),
      accountModel.findById(toAccount),
    ])

    if (!fromUserAccount || !toUserAccount) {
      return res.status(400).json({
        message: "Invalid fromAccount or toAccount",
      })
    }

    // ✅ 4. Check status
    if (
      fromUserAccount.status !== "ACTIVE" ||
      toUserAccount.status !== "ACTIVE"
    ) {
      return res.status(400).json({
        message: "Both accounts must be ACTIVE",
      })
    }

    // ✅ 5. Balance check
    const balance = await fromUserAccount.getBalance()
    if (balance < amount) {
      return res.status(400).json({
        message: `Insufficient balance. Available: ${balance}`,
      })
    }

    // ✅ START TRANSACTION
    session.startTransaction()

    // ✅ 6. Create transaction
    const transaction = new transactionModel({
      fromAccount,
      toAccount,
      amount,
      idempotencyKey,
      status: "PENDING",
    })

    await transaction.save({ session })

    // ✅ 7. Ledger entries
    await ledgerModel.create(
      [
        {
          account: fromAccount,
          amount,
          transaction: transaction._id,
          type: "DEBIT",
        },
        {
          account: toAccount,
          amount,
          transaction: transaction._id,
          type: "CREDIT",
        },
      ],
      { session }
    )

    // ✅ 8. Mark completed
    transaction.status = "COMPLETED"
    await transaction.save({ session })

    // ✅ 9. Commit
    await session.commitTransaction()
    session.endSession()

    // ✅ 10. Send email (non-blocking)
    emailService
      .sendTransactionEmail(
        req.user.email,
        req.user.name,
        amount,
        toAccount
      )
      .catch((err) => {
        console.error("[EMAIL_ERROR]", err.message)
      })

    return res.status(201).json({
      message: "Transaction completed successfully",
      transaction,
    })
  } catch (error) {
    await session.abortTransaction()
    session.endSession()

    console.error("[CREATE_TRANSACTION_ERROR]", error)

    return res.status(500).json({
      message: "Transaction failed",
      error: error.message,
    })
  }
}

/**
 * INITIAL FUNDING (SYSTEM → USER)
 */
async function createInitialFundsTransaction(req, res) {
  const session = await mongoose.startSession()

  try {
    const { toAccount, amount, idempotencyKey } = req.body || {}

    // ✅ Validation
    if (!toAccount || !amount || !idempotencyKey) {
      return res.status(400).json({
        message: "toAccount, amount and idempotencyKey are required",
      })
    }

    if (amount <= 0) {
      return res.status(400).json({
        message: "Amount must be greater than 0",
      })
    }

    // ✅ Idempotency
    const existingTx = await transactionModel.findOne({ idempotencyKey })
    if (existingTx) {
      return res.status(200).json({
        message: "Transaction already processed",
        transaction: existingTx,
      })
    }

    // ✅ Accounts
    const toUserAccount = await accountModel.findById(toAccount)

    if (!toUserAccount) {
      return res.status(400).json({
        message: "Invalid toAccount",
      })
    }

    const systemAccount = await accountModel.findOne({
      user: req.user._id,
    })

    if (!systemAccount) {
      return res.status(400).json({
        message: "System account not found",
      })
    }

    session.startTransaction()

    // ✅ Create transaction
    const transaction = new transactionModel({
      fromAccount: systemAccount._id,
      toAccount,
      amount,
      idempotencyKey,
      status: "PENDING",
    })

    await transaction.save({ session })

    // ✅ Ledger
    await ledgerModel.create(
      [
        {
          account: systemAccount._id,
          amount,
          transaction: transaction._id,
          type: "DEBIT",
        },
        {
          account: toAccount,
          amount,
          transaction: transaction._id,
          type: "CREDIT",
        },
      ],
      { session }
    )

    transaction.status = "COMPLETED"
    await transaction.save({ session })

    await session.commitTransaction()
    session.endSession()

    return res.status(201).json({
      message: "Initial funds transaction completed successfully",
      transaction,
    })
  } catch (error) {
    await session.abortTransaction()
    session.endSession()

    console.error("[INITIAL_FUNDS_ERROR]", error)

    return res.status(500).json({
      message: "Initial funding failed",
      error: error.message,
    })
  }
}

module.exports = {
  createTransaction,
  createInitialFundsTransaction,
}