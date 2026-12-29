const Room = require('../models/Room');
const Booking = require('../models/Booking');

const createBooking = async (req, res) => {
    const { roomId, date, startTime, endTime, specialNote } = req.body;

    const room = await Room.findById(roomId);
    if (!room) {
        return res.status(404).json({ error: 'Room not found' });
    }

    // Validate date is today or future
    const today = new Date().toISOString().split('T')[0];
    if (date < today) {
        return res.status(400).json({ error: 'Date must be today or in the future' });
    }

    // Validate hours: startHour 8-19, endHour > startHour, max 20
    const startHour = Number(startTime.split(':')[0]);
    const endHour = Number(endTime.split(':')[0]);

    if (startHour < 8 || startHour > 19) {
        return res.status(400).json({ error: 'Start hour must be between 8 and 19' });
    }

    if (endHour <= startHour || endHour > 20) {
        return res.status(400).json({ error: 'End hour must be greater than start hour and at most 20' });
    }

    // Conflict check: any confirmed booking for same room & date where existing.startHour < newEndHour AND existing.endHour > newStartHour
    const startMinutes = startHour * 60;
    const endMinutes = endHour * 60;

    const conflict = await Booking.findOne({
        roomId,
        date,
        status: 'confirmed',
        $or: [
            { startHour: { $lt: endHour }, endHour: { $gt: startHour } }
        ]
    });

    if (conflict) {
        return res.status(409).json({ error: 'Booking conflict - room already booked for this time slot' });
    }

    // Compute total cost
    const durationHours = endHour - startHour;
    const totalCost = durationHours * room.hourlyRate;

    const booking = await Booking.create({
        roomId,
        userId: req.user.id,
        date,
        startTime,
        endTime,
        startHour,
        endHour,
        totalCost,
        specialNote,
    });

    // Push booking to user's bookings array
    await User.updateOne({ _id: req.user.id }, { $push: { bookings: booking._id } });

    // Increment room's bookingCount
    await Room.updateOne({ _id: roomId }, { $inc: { bookingCount: 1 } });

    res.status(201).json(booking);
};

const getMyBookings = async (req, res) => {
    const bookings = await Booking.find({ userId: req.user.id }).populate('roomId', 'name image floor hourlyRate');
    res.json(bookings);
};

const cancelBooking = async (req, res) => {
    const { id } = req.params;

    const booking = await Booking.findById(id);
    if (!booking) {
        return res.status(404).json({ error: 'Booking not found' });
    }

    if (booking.userId.toString() !== req.user.id) {
        return res.status(403).json({ error: 'Forbidden - not your booking' });
    }

    // Set status to cancelled
    await Booking.findByIdAndUpdate(id, { status: 'cancelled' }, { new: true });

    // Pull booking from user's bookings array
    await User.updateOne({ _id: req.user.id }, { $pull: { bookings: id } });

    // Decrement room's bookingCount
    await Room.updateOne({ _id: booking.roomId }, { $inc: { bookingCount: -1 } });

    res.json({ message: 'Booking cancelled successfully' });
};

module.exports = { createBooking, getMyBookings, cancelBooking };
