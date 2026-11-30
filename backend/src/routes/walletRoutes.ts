import express, { Response } from 'express';
import { protect, AuthRequest } from '../middleware/authMiddleware';
import Wallet from '../models/Wallet';
import BankAccount from '../models/BankAccount';
import Transaction from '../models/Transaction';

const router = express.Router();

// @desc    Get user's wallet balance
// @route   GET /api/wallet/balance
// @access  Private (requires login)
router.get('/balance', protect, async (req: AuthRequest, res: Response): Promise<void | Response> => {
  try {
    const wallet = await Wallet.findOne({ user: req.user._id });

    if (!wallet) {
      return res.status(404).json({ error: 'Wallet not found' });
    }

    res.json(wallet);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// @desc    Add money to user's wallet (Instant, Card, or Linked Bank/UPI)
// @route   POST /api/wallet/add
// @access  Private
router.post('/add', protect, async (req: AuthRequest, res: Response): Promise<void | Response> => {
  try {
    const { amount, source = 'instant', bankAccountId, promoCode } = req.body;
    const addAmount = Number(amount);

    if (!addAmount || addAmount <= 0) {
      return res.status(400).json({ error: 'Please enter a valid amount greater than 0' });
    }

    // If funding from a linked bank account via UPI, verify and deduct bank balance
    let sourceLabel = source === 'card' ? 'Demo Card (•••• 4242)' : 'Instant Top-Up';
    if (source === 'upi') {
      if (!bankAccountId) {
        return res.status(400).json({ error: 'Please select a bank account for UPI top-up' });
      }
      const bank = await BankAccount.findOne({ _id: bankAccountId, user: req.user._id });
      if (!bank) {
        return res.status(404).json({ error: 'Bank account not found' });
      }
      if (bank.balance < addAmount) {
        return res.status(400).json({ error: 'Insufficient bank account balance' });
      }
      bank.balance = Number((bank.balance - addAmount).toFixed(2));
      await bank.save();
      sourceLabel = `${bank.bankName} (•••• ${bank.accountNumberLast4})`;
    }

    // Find or create wallet
    let wallet = await Wallet.findOne({ user: req.user._id });
    if (!wallet) {
      wallet = await Wallet.create({ user: req.user._id });
    }

    // Optional promo code bonus: NEXA50 gives ₹50 cashback on ₹100+
    let bonus = 0;
    if (promoCode && String(promoCode).trim().toUpperCase() === 'NEXA50' && addAmount >= 100) {
      bonus = 50;
    }

    const totalAdded = Number((addAmount + bonus).toFixed(2));
    wallet.balance = Number((wallet.balance + totalAdded).toFixed(2));
    wallet.rewardPoints += 5;
    await wallet.save();

    // Record DEPOSIT transaction so it shows up in Recent Transactions
    const transaction = await Transaction.create({
      receiverId: req.user._id,
      title: bonus > 0
        ? `Added to Wallet via ${sourceLabel} (+₹${bonus} NEXA50 Bonus)`
        : `Added to Wallet via ${sourceLabel}`,
      amount: totalAdded,
      type: 'DEPOSIT',
      status: 'SUCCESS',
      category: 'Wallet Top-up',
      reference: `DEP_${Date.now()}`,
    });

    res.status(201).json({
      message: 'Money added to wallet successfully!',
      wallet,
      bonus,
      totalAdded,
      transaction,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
