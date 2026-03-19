var express = require('express');
var router = express.Router();
let inventoryModel = require('../schemas/inventory')

// GET all inventories (join with product)
router.get('/', async function (req, res) {
    try {
        let data = await inventoryModel.find().populate('product');
        res.send(data);
    } catch (error) {
        res.status(500).send({ message: error.message })
    }
});

// GET inventory by ID (join with product)
router.get('/:id', async function (req, res) {
    try {
        let id = req.params.id;
        let result = await inventoryModel.findById(id).populate('product');
        if (result) {
            res.send(result)
        } else {
            res.status(404).send({ message: "INVENTORY NOT FOUND" })
        }
    } catch (error) {
        res.status(404).send({ message: error.message })
    }
});

// POST add_stock - tăng stock theo quantity
router.post('/add_stock', async function (req, res) {
    try {
        let { product, quantity } = req.body;
        let inventory = await inventoryModel.findOne({ product: product });
        if (!inventory) {
            return res.status(404).send({ message: "INVENTORY NOT FOUND FOR THIS PRODUCT" })
        }
        inventory.stock += quantity;
        await inventory.save();
        res.send(inventory);
    } catch (error) {
        res.status(500).send({ message: error.message })
    }
});

// POST remove_stock - giảm stock theo quantity
router.post('/remove_stock', async function (req, res) {
    try {
        let { product, quantity } = req.body;
        let inventory = await inventoryModel.findOne({ product: product });
        if (!inventory) {
            return res.status(404).send({ message: "INVENTORY NOT FOUND FOR THIS PRODUCT" })
        }
        if (inventory.stock < quantity) {
            return res.status(400).send({ message: "NOT ENOUGH STOCK" })
        }
        inventory.stock -= quantity;
        await inventory.save();
        res.send(inventory);
    } catch (error) {
        res.status(500).send({ message: error.message })
    }
});

// POST reservation - giảm stock, tăng reserved theo quantity
router.post('/reservation', async function (req, res) {
    try {
        let { product, quantity } = req.body;
        let inventory = await inventoryModel.findOne({ product: product });
        if (!inventory) {
            return res.status(404).send({ message: "INVENTORY NOT FOUND FOR THIS PRODUCT" })
        }
        if (inventory.stock < quantity) {
            return res.status(400).send({ message: "NOT ENOUGH STOCK TO RESERVE" })
        }
        inventory.stock -= quantity;
        inventory.reserved += quantity;
        await inventory.save();
        res.send(inventory);
    } catch (error) {
        res.status(500).send({ message: error.message })
    }
});

// POST sold - giảm reserved, tăng soldCount theo quantity
router.post('/sold', async function (req, res) {
    try {
        let { product, quantity } = req.body;
        let inventory = await inventoryModel.findOne({ product: product });
        if (!inventory) {
            return res.status(404).send({ message: "INVENTORY NOT FOUND FOR THIS PRODUCT" })
        }
        if (inventory.reserved < quantity) {
            return res.status(400).send({ message: "NOT ENOUGH RESERVED TO SELL" })
        }
        inventory.reserved -= quantity;
        inventory.soldCount += quantity;
        await inventory.save();
        res.send(inventory);
    } catch (error) {
        res.status(500).send({ message: error.message })
    }
});

module.exports = router;
