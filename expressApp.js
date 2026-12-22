import express  from 'express';

const app = express();
const PORT = 4000;

app.use(express.json());

const items = [
  {
    id: 1,
    name: 'Basmati Rice',
    category: 'Grains',
    unit: '1 kg',
    price: 120,
    stock: 50,
  },
  {
    id: 2,
    name: 'Toor Dal',
    category: 'Pulses',
    unit: '1 kg',
    price: 160,
    stock: 8,
  },
  {
    id: 3,
    name: 'Butter',
    category: 'Dairy',
    unit: '100 g',
    price: 56,
    stock: 30,
  },
];


app.get('/', (req, res) => {
  res.status(200).send(`
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <title>Neighbourhood Grocery Store</title>
      </head>
      <body style="font-family: Arial, sans-serif; padding: 2rem;">
        <h1>Welcome to the Neighbourhood Grocery Store!</h1>
        <p>Fresh grains, pulses, dairy, and daily staples delivered right in your neighbourhood.</p>
        <p>Visit <a href="/timings">/timings</a> for opening hours or <a href="/items">/items</a> for our API catalog.</p>
      </body>
    </html>
  `);
});

app.get('/timings', (req, res) => {
  res.status(200).send(`
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <title>Store Timings - Neighbourhood Grocery Store</title>
      </head>
      <body style="font-family: Arial, sans-serif; padding: 2rem;">
        <h1>Neighbourhood Grocery Store</h1>
        <h2>Opening Hours</h2>
        <ul>
          <li><strong>Monday – Saturday:</strong> 7:00 AM – 9:30 PM</li>
          <li><strong>Sunday:</strong> 8:00 AM – 8:00 PM</li>
        </ul>
        <p><a href="/">Back to Home</a></p>
      </body>
    </html>
  `);
});

app.get('/items', (req, res) => {
  res.status(200).json(items);
});


app.get('/items/low-stock', (req, res) => {
  const lowStockItems = items.filter((item) => item.stock < 10);
  res.status(200).json(lowStockItems);
});


app.get('/items/:id', (req, res) => {
  const itemId = Number(req.params.id);
  const item = items.find((entry) => entry.id === itemId);

  if (!item) {
    return res.status(404).json({ message: `Item with id ${req.params.id} not found` });
  }

  return res.status(200).json(item);
});


app.post('/items', (req, res) => {
  const { id, name, category, unit, price, stock } = req.body ?? {};

  
  if (
    id === undefined ||
    id === null ||
    !name ||
    !category ||
    !unit ||
    price === undefined ||
    price === null ||
    stock === undefined ||
    stock === null
  ) {
    return res.status(400).json({
      message: 'All fields (id, name, category, unit, price, stock) are required',
    });
  }

  
  if (typeof price !== 'number' || Number.isNaN(price) || price <= 0) {
    return res.status(400).json({
      message: 'Price must be a positive number',
    });
  }


  const existingItem = items.find((entry) => entry.id === Number(id));
  if (existingItem) {
    return res.status(409).json({
      message: `Item with id ${id} already exists`,
    });
  }

  const newItem = {
    id: Number(id),
    name,
    category,
    unit,
    price,
    stock,
  };

  items.push(newItem);

  return res.status(201).json({
    message: 'Item added successfully',
    item: newItem,
  });
});

// Update item details without changing the id
app.put('/items/:id', (req, res) => {
  const itemId = Number(req.params.id);
  const itemIndex = items.findIndex((entry) => entry.id === itemId);

  if (itemIndex === -1) {
    return res.status(404).json({ message: `Item with id ${req.params.id} not found` });
  }

  const { name, category, unit, price, stock } = req.body ?? {};

  if (price !== undefined && (typeof price !== 'number' || Number.isNaN(price) || price <= 0)) {
    return res.status(400).json({ message: 'Price must be a positive number' });
  }

  const existingItem = items[itemIndex];
  const updatedItem = {
    ...existingItem,
    ...(name !== undefined ? { name } : {}),
    ...(category !== undefined ? { category } : {}),
    ...(unit !== undefined ? { unit } : {}),
    ...(price !== undefined ? { price } : {}),
    ...(stock !== undefined ? { stock } : {}),
    id: existingItem.id, 
  };

  items[itemIndex] = updatedItem;

  return res.status(200).json({
    message: 'Item updated successfully',
    item: updatedItem,
  });
});

app.delete('/items/:id', (req, res) => {
  const itemId = Number(req.params.id);
  const itemIndex = items.findIndex((entry) => entry.id === itemId);

  if (itemIndex === -1) {
    return res.status(404).json({ message: `Item with id ${req.params.id} not found` });
  }

  const [deletedItem] = items.splice(itemIndex, 1);

  return res.status(200).json({
    message: 'Item deleted successfully',
    item: deletedItem,
  });
});


app.use((req, res) => {
  res.status(404).json({
    message: `Route ${req.originalUrl} not found`,
  });
});

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      message: 'Invalid JSON in request body',
    });
  }

  console.error(err.stack || err.message);
  return res.status(500).json({
    message: 'Internal Server Error',
  });
});

app.listen(PORT, () => {
  console.log(`Express Server running at http://localhost:${PORT}`);
});
