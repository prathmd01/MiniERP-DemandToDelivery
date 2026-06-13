import { asyncHandler } from '../../shared/utils/asyncHandler.js';
import { successResponse } from '../../shared/utils/response.js';
import { productService } from './product.service.js';

export const createProduct = asyncHandler(async (req, res) => {
  const product = await productService.create(req.body);
  return successResponse(res, product, 'Product created successfully', 201);
});

export const getProducts = asyncHandler(async (req, res) => {
  const products = await productService.findAll();
  return successResponse(res, products, 'Products retrieved');
});

export const getProductById = asyncHandler(async (req, res) => {
  const product = await productService.findById(Number(req.params.id));
  return successResponse(res, product, 'Product retrieved');
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await productService.update(Number(req.params.id), req.body);
  return successResponse(res, product, 'Product updated successfully');
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const result = await productService.delete(Number(req.params.id));
  return successResponse(res, result, 'Product deleted successfully');
});
