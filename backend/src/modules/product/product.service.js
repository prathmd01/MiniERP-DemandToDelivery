import { AppError } from '../../shared/utils/asyncHandler.js';
import { productRepository } from './product.repository.js';

export const toProductDTO = (product) => ({
  id: product.id,
  name: product.name,
  salesPrice: Number(product.salesPrice),
  costPrice: Number(product.costPrice),
  procurementStrategy: product.procurementStrategy,
  procurementType: product.procurementType,
  inventory: product.inventory
    ? {
        id: product.inventory.id,
        onHandQty: Number(product.inventory.onHandQty),
        reservedQty: Number(product.inventory.reservedQty),
        freeToUseQty: Number(product.inventory.freeToUseQty),
      }
    : null,
  createdAt: product.createdAt,
  updatedAt: product.updatedAt,
});

export const productService = {
  async create(data) {
    const product = await productRepository.create(data);
    return toProductDTO({ ...product, inventory: null });
  },

  async findAll() {
    const products = await productRepository.findAll();
    return products.map(toProductDTO);
  },

  async findById(id) {
    const product = await productRepository.findById(id);
    if (!product) {
      throw new AppError('Product not found', 404);
    }
    return toProductDTO(product);
  },

  async update(id, data) {
    const existing = await productRepository.findById(id);
    if (!existing) {
      throw new AppError('Product not found', 404);
    }
    const product = await productRepository.update(id, data);
    return toProductDTO(product);
  },

  async delete(id) {
    const existing = await productRepository.findById(id);
    if (!existing) {
      throw new AppError('Product not found', 404);
    }
    await productRepository.delete(id);
    return { id };
  },
};
