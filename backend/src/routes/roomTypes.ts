import { Router, Response, Request } from 'express';
import { body, validationResult } from 'express-validator';
import RoomType from '../models/RoomType.js';
import { adminAuth, AdminRequest } from '../middleware/adminAuth.js';

const router = Router();

// Get all rooms for a property
router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { propertyId } = req.query;

    if (!propertyId) {
      res.status(400).json({ message: 'Property ID is required' });
      return;
    }

    const rooms = await RoomType.find({ propertyId, isActive: true }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: rooms,
    });
  } catch (error: any) {
    console.error('Error fetching room types:', error);
    res.status(500).json({ message: error.message || 'Error fetching room types' });
  }
});

// Get single room by ID
router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const room = await RoomType.findById(req.params.id).populate('propertyId');

    if (!room) {
      res.status(404).json({ message: 'Room type not found' });
      return;
    }

    res.status(200).json({
      success: true,
      data: room,
    });
  } catch (error: any) {
    console.error('Error fetching room type:', error);
    res.status(500).json({ message: error.message || 'Error fetching room type' });
  }
});

// Create room (admin only)
router.post(
  '/',
  adminAuth,
  [
    body('propertyId').notEmpty().withMessage('Property ID is required'),
    body('name').trim().notEmpty().withMessage('Room name is required'),
    body('meal').isIn(['breakfast', 'half-board', 'full-board']).withMessage('Invalid meal plan'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('maxGuests').isInt({ min: 1 }).withMessage('Max guests must be at least 1'),
    body('maxInventory').isInt({ min: 1 }).withMessage('Max inventory must be at least 1'),
    body('pricePerNight').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
    body('image').trim().notEmpty().withMessage('Image URL is required'),
  ],
  async (req: AdminRequest, res: Response): Promise<void> => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }

    try {
      const { propertyId, name, meal, description, maxGuests, maxInventory, pricePerNight, taxExclusive, amenities, image } = req.body;

      const roomType = new RoomType({
        propertyId,
        name,
        meal,
        description,
        maxGuests,
        maxInventory,
        pricePerNight,
        taxExclusive: taxExclusive !== undefined ? taxExclusive : true,
        amenities: amenities || [],
        image,
      });

      await roomType.save();

      res.status(201).json({
        success: true,
        message: 'Room type created successfully',
        data: roomType,
      });
    } catch (error: any) {
      console.error('Error creating room type:', error);
      res.status(500).json({ message: error.message || 'Error creating room type' });
    }
  }
);

// Update room (admin only)
router.put(
  '/:id',
  adminAuth,
  [
    body('name').optional().trim().notEmpty(),
    body('pricePerNight').optional().isFloat({ min: 0 }),
    body('maxInventory').optional().isInt({ min: 1 }),
    body('isActive').optional().isBoolean(),
  ],
  async (req: AdminRequest, res: Response): Promise<void> => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }

    try {
      const roomType = await RoomType.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
      });

      if (!roomType) {
        res.status(404).json({ message: 'Room type not found' });
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Room type updated successfully',
        data: roomType,
      });
    } catch (error: any) {
      console.error('Error updating room type:', error);
      res.status(500).json({ message: error.message || 'Error updating room type' });
    }
  }
);

// Delete room (admin only)
router.delete('/:id', adminAuth, async (req: AdminRequest, res: Response): Promise<void> => {
  try {
    const roomType = await RoomType.findByIdAndDelete(req.params.id);

    if (!roomType) {
      res.status(404).json({ message: 'Room type not found' });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Room type deleted successfully',
    });
  } catch (error: any) {
    console.error('Error deleting room type:', error);
    res.status(500).json({ message: error.message || 'Error deleting room type' });
  }
});

export default router;
