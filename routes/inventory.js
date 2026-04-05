const express = require('express');
const router = express.Router();

const InventoryModel = require('../schemas/inventory');
const ProductModel = require('../schemas/products');

async function getInventoryByProduct(productId) {
    return InventoryModel.findOne({ product: productId });
}

router.get('/', async function (req, res, next) {
    try {
        let data = await InventoryModel.find().populate({
            path: 'product',
            select: 'title price description category images'
        });
        res.send(data);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

router.get('/:id', async function (req, res, next) {
    try {
        let id = req.params.id;
        let inventory = await InventoryModel.findById(id).populate({
            path: 'product',
            select: 'title price description category images'
        });
        if (!inventory) {
            return res.status(404).send({ message: 'Inventory not found' });
        }
        res.send(inventory);
    } catch (error) {
        res.status(404).send({ message: error.message });
    }
});

router.post('/add_stock', async function (req, res, next) {
    try {
        let { product, quantity } = req.body;
        quantity = Number(quantity) || 0;
        if (!product || quantity <= 0) {
            return res.status(400).send({ message: 'product and quantity (>0) are required' });
        }

        let inventory = await getInventoryByProduct(product);
        if (!inventory) {
            return res.status(404).send({ message: 'Inventory not found' });
        }

        inventory.stock += quantity;
        await inventory.save();
        res.send(inventory);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

router.post('/remove_stock', async function (req, res, next) {
    try {
        let { product, quantity } = req.body;
        quantity = Number(quantity) || 0;
        if (!product || quantity <= 0) {
            return res.status(400).send({ message: 'product and quantity (>0) are required' });
        }

        let inventory = await getInventoryByProduct(product);
        if (!inventory) {
            return res.status(404).send({ message: 'Inventory not found' });
        }

        if (inventory.stock < quantity) {
            return res.status(400).send({ message: 'Not enough stock to remove' });
        }

        inventory.stock -= quantity;
        await inventory.save();
        res.send(inventory);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

router.post('/reservation', async function (req, res, next) {
    try {
        let { product, quantity } = req.body;
        quantity = Number(quantity) || 0;
        if (!product || quantity <= 0) {
            return res.status(400).send({ message: 'product and quantity (>0) are required' });
        }

        let inventory = await getInventoryByProduct(product);
        if (!inventory) {
            return res.status(404).send({ message: 'Inventory not found' });
        }

        if (inventory.stock < quantity) {
            return res.status(400).send({ message: 'Not enough stock to reserve' });
        }

        inventory.stock -= quantity;
        inventory.reserved += quantity;
        await inventory.save();
        res.send(inventory);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

router.post('/sold', async function (req, res, next) {
    try {
        let { product, quantity } = req.body;
        quantity = Number(quantity) || 0;
        if (!product || quantity <= 0) {
            return res.status(400).send({ message: 'product and quantity (>0) are required' });
        }

        let inventory = await getInventoryByProduct(product);
        if (!inventory) {
            return res.status(404).send({ message: 'Inventory not found' });
        }

        if (inventory.reserved < quantity) {
            return res.status(400).send({ message: 'Not enough reserved stock to mark as sold' });
        }

        inventory.reserved -= quantity;
        inventory.soldCount += quantity;
        await inventory.save();
        res.send(inventory);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

module.exports = router;