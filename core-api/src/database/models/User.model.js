const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { ROLES } = require('../../constants/roles');

const SALT_ROUNDS = 12;

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 60,
        },
        email: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true, // "Ana@Mail.com" and "ana@mail.com" are the same account
            match: [/^\S+@\S+\.\S+$/, 'is not a valid email'],
        },
        phone: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            match: [/^\+?[0-9]{7,15}$/, 'is not a valid phone number'],
        },
        password: {
            type: String,
            required: true,
            minlength: 8,
            select: false, // never returned by queries unless asked for with .select('+password')
        },
        role: {
            type: String,
            enum: Object.values(ROLES),
            required: true,
            immutable: true, // a customer can't later be turned into an admin by an update
        },
        isActive: {
            // false = account disabled (blocks login), without deleting data
            type: Boolean,
            default: true,
        },
        addresses: {
            type: String,
            default: undefined,
        },
    },
    {
        timestamps: true, // manages createdAt / updatedAt automatically
        toJSON: {
            virtuals: true,
            transform: (_doc, ret) => {
                delete ret._id;
                delete ret.__v;
                delete ret.password;
                return ret;
            },
        },
    },
);

userSchema.index({ role: 1 });

// Hash the password whenever it is set or changed.
// Runs on .save() / .create() — NOT on findOneAndUpdate, so always change
// passwords by loading the user, setting user.password, and calling save().
userSchema.pre('save', async function () {
    if (!this.isModified('password')) return;
    this.password = await bcrypt.hash(this.password, SALT_ROUNDS);
});

// Usage: const user = await User.findOne({ email }).select('+password');
//        const ok = await user.comparePassword(plainText);
userSchema.methods.comparePassword = function (candidate) {
    if (!this.password) {
        throw new Error('Password not loaded — query with .select("+password")');
    }
    return bcrypt.compare(candidate, this.password);
};

module.exports = mongoose.model('User', userSchema);
