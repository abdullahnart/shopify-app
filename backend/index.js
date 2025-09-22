const express = require('express');
const cors = require('cors');
const multer = require('multer');
const app = express();
const port = 4002;

app.use(cors());
app.use(express.json());

// Multer setup for image upload
const storage = multer.memoryStorage();
const upload = multer({ storage });

// Health check
app.get('/', (req, res) => {
  res.send('Shopify App Backend Running');
});

const axios = require('axios');
require('dotenv').config();

// GET /api/products - fetch products from Shopify
app.get('/api/products', async (req, res) => {
  const SHOPIFY_SHOP = process.env.SHOPIFY_SHOP;
  const SHOPIFY_ACCESS_TOKEN = process.env.SHOPIFY_ACCESS_TOKEN;
  if (!SHOPIFY_SHOP || !SHOPIFY_ACCESS_TOKEN) {
    return res.status(500).json({ error: 'Shopify credentials not set' });
  }
  try {
    const response = await axios.get(
      `https://${SHOPIFY_SHOP}/admin/api/2023-10/products.json`,
      {
        headers: {
          'X-Shopify-Access-Token': SHOPIFY_ACCESS_TOKEN,
          'Content-Type': 'application/json'
        }
      }
    );
    res.json(response.data);
  } catch (error) {
    // Log detailed error for debugging
    console.error('Shopify API error:', error.response?.data || error.message, error.stack);
    res.status(500).json({
      error: error.response?.data || error.message,
      details: error.stack
    });
  }
});

// Shopify API integration for product creation
app.post('/api/products', upload.single('image'), async (req, res) => {
  const { title, description, price } = req.body;
  const imageFile = req.file;

  if (!title || !description || !price) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  // Shopify credentials from environment variables
  const SHOPIFY_SHOP = process.env.SHOPIFY_SHOP;
  const SHOPIFY_ACCESS_TOKEN = process.env.SHOPIFY_ACCESS_TOKEN;
  if (!SHOPIFY_SHOP || !SHOPIFY_ACCESS_TOKEN) {
    return res.status(500).json({ error: 'Shopify credentials not set' });
  }

  try {
    // Prepare product data
    const productData = {
      product: {
        title,
        body_html: description,
        variants: [
          { price }
        ]
      }
    };

    // If image is provided, convert to base64 and add to productData
    if (imageFile) {
      const base64Image = imageFile.buffer.toString('base64');
      productData.product.images = [
        {
          attachment: base64Image,
          filename: imageFile.originalname
        }
      ];
    }

    // Create product in Shopify
    const response = await axios.post(
      `https://${SHOPIFY_SHOP}/admin/api/2023-10/products.json`,
      productData,
      {
        headers: {
          'X-Shopify-Access-Token': SHOPIFY_ACCESS_TOKEN,
          'Content-Type': 'application/json'
        }
      }
    );

    res.json({ message: 'Product created successfully', product: response.data.product });
  } catch (error) {
    res.status(500).json({ error: error.response?.data || error.message });
  }
});

app.listen(port, () => {
  console.log(`Backend listening at http://localhost:${port}`);
});
