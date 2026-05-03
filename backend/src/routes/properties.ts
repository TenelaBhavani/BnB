import { Router, Request, Response } from 'express'
import Property from '../models/Property.js'
import { verifyAuth, AuthRequest } from '../middleware/auth.js'
import multer from 'multer'
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'

const router = Router()

// Get current directory in ES modules
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Configure multer for file uploads
const uploadDir = path.join(__dirname, '../../public/uploads')

// Create uploads directory if it doesn't exist
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true })
}

const storage = multer.diskStorage({
  destination: (req: any, file: any, cb: any) => {
    cb(null, uploadDir)
  },
  filename: (req: any, file: any, cb: any) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9)
    cb(null, 'property-' + uniqueSuffix + path.extname(file.originalname))
  }
})

const upload = multer({
  storage,
  fileFilter: (req: any, file: any, cb: any) => {
    // Allow only image files
    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp']
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true)
    } else {
      cb(new Error('Only JPEG, PNG, and WebP images are allowed'))
    }
  },
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB per file
  }
})

// ✅ GET ALL
router.get('/', async (req: Request, res: Response) => {
  try {
    const properties = await Property.find({ isActive: true }).sort({ createdAt: -1 })

    res.status(200).json({
      success: true,
      data: properties
    })
  } catch (error: any) {
    console.error('Fetch error:', error)
    res.status(500).json({ success: false, message: error.message })
  }
})

// ✅ GET SINGLE
router.get('/:id', async (req: Request, res: Response) => {
  try {
    let property = null
    const { id } = req.params

    // check ObjectId
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      property = await Property.findById(id)
    }

    // fallback by slug
    if (!property) {
      property = await Property.findOne({ slug: id })
    }

    if (!property) {
      return res.status(404).json({ message: 'Property not found' })
    }

    res.status(200).json({
      success: true,
      data: property
    })
  } catch (error: any) {
    console.error('Fetch single error:', error)
    res.status(500).json({ message: error.message })
  }
})

// ✅ CREATE (FINAL FIXED VERSION)
router.post('/', async (req: Request, res: Response) => {
  try {
    const {
      name,
      location,
      city,
      state,
      totalRooms,
      description
    } = req.body

    if (!name) {
      return res.status(400).json({ message: 'Name is required' })
    }

    const property = new Property({
  name,
  slug: name.toLowerCase().replace(/\s+/g, '-'),

  tagline: description || '',
  description: description || '',
  longDescription: description || '',

  location: location || `${city || ''}, ${state || ''}`,

  bedrooms: totalRooms ? Number(totalRooms) : 1,
  bathrooms: 1,
  maxGuests: totalRooms ? Number(totalRooms) : 1,

  basePrice: 1000,

  // ✅ FIX HERE
  images: [
    "https://images.unsplash.com/photo-1566073771259-6a8506099945"
  ],

  amenities: [],
  highlights: [],

  isActive: true
})

    await property.save()

    res.status(201).json({
      success: true,
      message: 'Property created successfully',
      data: property
    })
  } catch (error: any) {
    console.error('CREATE ERROR:', error)
    res.status(500).json({
      success: false,
      message: error.message
    })
  }
})

// ✅ UPDATE
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const property = await Property.findByIdAndUpdate(req.params.id, req.body, {
      new: true
    })

    if (!property) {
      return res.status(404).json({ message: 'Property not found' })
    }

    res.status(200).json({
      success: true,
      message: 'Updated successfully',
      data: property
    })
  } catch (error: any) {
    console.error('Update error:', error)
    res.status(500).json({ message: error.message })
  }
})

// ✅ DELETE
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const property = await Property.findByIdAndDelete(req.params.id)

    if (!property) {
      return res.status(404).json({ message: 'Property not found' })
    }

    res.status(200).json({
      success: true,
      message: 'Deleted successfully'
    })
  } catch (error: any) {
    console.error('Delete error:', error)
    res.status(500).json({ message: error.message })
  }
})

// ✅ GET USER'S LISTINGS (Host Dashboard)
router.get('/host/my-listings', verifyAuth, async (req: AuthRequest, res: Response) => {
  try {
    const properties = await Property.find({ owner: req.userId }).sort({ createdAt: -1 })

    res.status(200).json({
      success: true,
      data: properties,
      count: properties.length
    })
  } catch (error: any) {
    console.error('Fetch listings error:', error)
    res.status(500).json({ success: false, message: error.message })
  }
})

// ✅ CREATE PROPERTY (Host - with owner)
router.post('/host/create', verifyAuth, async (req: AuthRequest, res: Response) => {
  try {
    const {
      name,
      tagline,
      description,
      longDescription,
      location,
      bedrooms,
      bathrooms,
      maxGuests,
      basePrice,
      images,
      amenities,
      highlights
    } = req.body

    // Validation
    if (!name || !location) {
      return res.status(400).json({ 
        success: false,
        message: 'Name and location are required' 
      })
    }

    const property = new Property({
      owner: req.userId,
      name,
      tagline: tagline || '',
      description: description || '',
      longDescription: longDescription || '',
      location,
      bedrooms: bedrooms || 1,
      bathrooms: bathrooms || 1,
      maxGuests: maxGuests || 1,
      basePrice: basePrice || 0,
      images: images || [],
      amenities: amenities || [],
      highlights: highlights || [],
      status: 'draft',
      isActive: false
    })

    await property.save()

    res.status(201).json({
      success: true,
      message: 'Property created as draft',
      data: property
    })
  } catch (error: any) {
    console.error('Create property error:', error)
    res.status(500).json({
      success: false,
      message: error.message
    })
  }
})

// ✅ UPDATE PROPERTY (Host - update draft)
router.put('/host/:id', verifyAuth, async (req: AuthRequest, res: Response) => {
  try {
    const property = await Property.findOne({
      _id: req.params.id,
      owner: req.userId
    })

    if (!property) {
      return res.status(404).json({ 
        success: false,
        message: 'Property not found or unauthorized' 
      })
    }

    // Only allow updates if status is draft
    if (property.status !== 'draft') {
      return res.status(403).json({
        success: false,
        message: 'Can only update draft properties'
      })
    }

    // Update allowed fields
    const allowedFields = [
      'name', 'tagline', 'description', 'longDescription', 'location',
      'bedrooms', 'bathrooms', 'maxGuests', 'basePrice', 'images',
      'amenities', 'highlights'
    ]

    Object.keys(req.body).forEach(key => {
      if (allowedFields.includes(key)) {
        (property as any)[key] = req.body[key]
      }
    })

    await property.save()

    res.status(200).json({
      success: true,
      message: 'Property updated',
      data: property
    })
  } catch (error: any) {
    console.error('Update property error:', error)
    res.status(500).json({
      success: false,
      message: error.message
    })
  }
})

// ✅ PUBLISH PROPERTY (Host - publish draft)
router.post('/host/:id/publish', verifyAuth, async (req: AuthRequest, res: Response) => {
  try {
    const property = await Property.findOne({
      _id: req.params.id,
      owner: req.userId
    })

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found or unauthorized'
      })
    }

    // Validate required fields before publishing
    if (!property.name || !property.location || property.images.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Property must have name, location, and at least one image'
      })
    }

    property.status = 'published'
    property.isActive = true

    await property.save()

    res.status(200).json({
      success: true,
      message: 'Property published successfully',
      data: property
    })
  } catch (error: any) {
    console.error('Publish property error:', error)
    res.status(500).json({
      success: false,
      message: error.message
    })
  }
})

// ✅ DELETE PROPERTY (Host)
router.delete('/host/:id', verifyAuth, async (req: AuthRequest, res: Response) => {
  try {
    const property = await Property.findOne({
      _id: req.params.id,
      owner: req.userId
    })

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found or unauthorized'
      })
    }

    await Property.findByIdAndDelete(req.params.id)

    res.status(200).json({
      success: true,
      message: 'Property deleted successfully'
    })
  } catch (error: any) {
    console.error('Delete property error:', error)
    res.status(500).json({
      success: false,
      message: error.message
    })
  }
})

// ✅ UPLOAD PROPERTY IMAGES (Host)
router.post('/host/:id/upload-images', verifyAuth, upload.array('images', 10), async (req: AuthRequest, res: Response) => {
  try {
    // Verify property exists and user owns it
    const property = await Property.findOne({
      _id: req.params.id,
      owner: req.userId
    })

    if (!property) {
      // Clean up uploaded files if property doesn't exist
      if (req.files && Array.isArray(req.files)) {
        (req.files as any[]).forEach((file: any) => {
          fs.unlink(file.path, (err: any) => {
            if (err) console.error('Error deleting file:', err)
          })
        })
      }
      return res.status(404).json({
        success: false,
        message: 'Property not found or unauthorized'
      })
    }

    // Check if files were uploaded
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No files uploaded'
      })
    }

    // Generate URLs for uploaded files
    const imageUrls = (req.files as any[]).map((file: any) => {
      return `/uploads/${file.filename}`
    })

    res.status(200).json({
      success: true,
      message: 'Images uploaded successfully',
      imageUrls
    })
  } catch (error: any) {
    // Clean up uploaded files on error
    if (req.files && Array.isArray(req.files)) {
      (req.files as any[]).forEach((file: any) => {
        fs.unlink(file.path, (err: any) => {
          if (err) console.error('Error deleting file:', err)
        })
      })
    }

    console.error('Upload images error:', error)
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to upload images'
    })
  }
})

export default router
