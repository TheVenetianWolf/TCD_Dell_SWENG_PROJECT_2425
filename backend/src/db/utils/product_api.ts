import { Request, Response } from "express";

import {ProductData} from "../product.model";

// Get all products
export const getAllProducts = async (_: Request, res: Response) => {
  try {
    const products = await ProductData.find({});
    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

// Get a single product by ID
export const getProductById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const product = await ProductData.findById(id);
    if (!product) {
      res.status(404).json({ message: "Product not found" });
    }
    else
    res.status(200).json(product);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

// Add a new product. Can add multiple product at the same time if JSON body enclosed in square brackets []
export const addProduct = async (req: Request, res: Response) => {
  try {
    const product = await ProductData.create(req.body);
    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

// Update a product by ID
export const updateProduct = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const product = await ProductData.findByIdAndUpdate(id, req.body, { new: true });
    if (!product) {
      res.status(404).json({ message: "Product not found" });
    }
    else
    res.status(200).json(product);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

// Delete a product by ID
export const deleteProduct = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const deletedProduct = await ProductData.findByIdAndDelete(id);
    if (!deletedProduct) {
      res.status(404).json({ message: "Product not found" });
    }
    else
    res.status(200).json({ message: "Product deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

