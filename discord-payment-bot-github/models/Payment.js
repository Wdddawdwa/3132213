import mongoose from 'mongoose';

const PaymentSchema = new mongoose.Schema({
    userId: { type: String, required: true },
    username: { type: String, required: true },
    week: { type: String, required: true }, // Format: 2025-W48
    paid: { type: Boolean, default: false },
    note: { type: String, default: '' },
    updatedAt: { type: Date, default: Date.now }
});

PaymentSchema.index({ userId: 1, week: 1 }, { unique: true });

export default mongoose.model('Payment', PaymentSchema);
