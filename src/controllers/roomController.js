const Room = require('../models/Room');
const Booking = require('../models/Booking');

const getRooms = async (req, res) => {
    const { latest, search, amenities, minRate, maxRate } = req.query;
    let filter = {};

    if (latest) {
        filter = {};
        return res.json(await Room.find(filter).sort({ createdAt: -1 }).limit(6));
    }

    if (search) {
        filter.name = { $regex: search, $options: 'i' };
    }

    if (amenities) {
        const amenityList = amenities.split(',').map((a) => a.trim()).filter((a) => a);
        filter.amenities = { $in: amenityList };
    }

    if (minRate !== undefined) {
        filter.hourlyRate = { ...filter.hourlyRate, $gte: Number(minRate) };
    }

    if (maxRate !== undefined) {
        filter.hourlyRate = { ...filter.hourlyRate, $lte: Number(maxRate) };
    }

    res.json(await Room.find(filter));
};

const getRoomById = async (req, res) => {
    const room = await Room.findById(req.params.id).populate('owner', 'name photoURL _id');
    if (!room) {
        return res.status(404).json({ error: 'Room not found' });
    }
    res.json(room);
};

const createRoom = async (req, res) => {
    const room = await Room.create({ ...req.body, owner: req.user.id });
    res.status(201).json(room);
};

const getMyListings = async (req, res) => {
    const rooms = await Room.find({ owner: req.user.id });
    res.json(rooms);
};

const updateRoom = async (req, res) => {
    const { id } = req.params;

    const room = await Room.findById(id);
    if (!room) {
        return res.status(404).json({ error: 'Room not found' });
    }

    if (room.owner.toString() !== req.user.id) {
        return res.status(403).json({ error: 'Forbidden - not room owner' });
    }

    const updated = await Room.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
    res.json(updated);
};

const deleteRoom = async (req, res) => {
    const { id } = req.params;

    const room = await Room.findById(id);
    if (!room) {
        return res.status(404).json({ error: 'Room not found' });
    }

    if (room.owner.toString() !== req.user.id) {
        return res.status(403).json({ error: 'Forbidden - not room owner' });
    }

    await Room.findByIdAndDelete(id);
    await Booking.deleteMany({ roomId: id });
    await User.updateMany({ bookings: id }, { $pull: { bookings: id } });

    res.json({ message: 'Room deleted successfully' });
};

module.exports = { getRooms, getRoomById, createRoom, getMyListings, updateRoom, deleteRoom };
