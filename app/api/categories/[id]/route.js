import connectDB from '@/lib/db';
import Category from '@/models/Category';
import Product from '@/models/Product';
import { invalidateCategories, invalidateProducts } from '@/lib/cache';
import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';

export async function PUT(request, { params }) {
  try {
    const auth = requireAdmin(request);
    if (!auth.ok) {
      return NextResponse.json({ success: false, message: auth.message }, { status: auth.status });
    }

    await connectDB();
    const { id } = await params;
    const body = await request.json();
    const name = body.name?.trim();

    if (!name) {
      return NextResponse.json({ success: false, message: 'Category name is required' }, { status: 400 });
    }

    const existing = await Category.findById(id);
    if (!existing) {
      return NextResponse.json({ success: false, message: 'Category not found' }, { status: 404 });
    }

    if (body.parentId !== undefined) {
      if (String(body.parentId || '') === id) {
        return NextResponse.json({ success: false, message: 'A category cannot be its own parent' }, { status: 400 });
      }

      const hasChildren = await Category.exists({ parent: existing._id });
      if (hasChildren && body.parentId) {
        return NextResponse.json(
          { success: false, message: 'This category has subcategories and must stay as a top-level category' },
          { status: 400 }
        );
      }

      if (body.parentId) {
        const parent = await Category.findById(body.parentId);
        if (!parent) {
          return NextResponse.json({ success: false, message: 'Parent category not found' }, { status: 400 });
        }
        if (parent.parent) {
          return NextResponse.json(
            { success: false, message: 'Subcategories cannot have children. Only two levels are allowed.' },
            { status: 400 }
          );
        }
        existing.parent = parent._id;
      } else {
        existing.parent = null;
      }
    }

    const oldName = existing.name;
    existing.name = name;
    existing.description = body.description?.trim() || '';
    if (body.image !== undefined) {
      existing.image = typeof body.image === 'string' ? body.image.trim() : '';
    }
    await existing.save();

    if (oldName !== name) {
      await Product.updateMany({ category: oldName }, { $set: { category: name } });
      await Product.updateMany({ subCategory: oldName }, { $set: { subCategory: name } });
      invalidateProducts();
    }
    invalidateCategories();

    return NextResponse.json({ success: true, category: existing }, { status: 200 });
  } catch (error) {
    const status = error.code === 11000 ? 409 : 400;
    const message = error.code === 11000 ? 'Category already exists' : error.message;
    return NextResponse.json({ success: false, message }, { status });
  }
}

export async function DELETE(request, { params }) {
  try {
    const auth = requireAdmin(request);
    if (!auth.ok) {
      return NextResponse.json({ success: false, message: auth.message }, { status: auth.status });
    }

    await connectDB();
    const { id } = await params;

    const category = await Category.findById(id);
    if (!category) {
      return NextResponse.json({ success: false, message: 'Category not found' }, { status: 404 });
    }

    const productCount = await Product.countDocuments({
      $or: [{ category: category.name }, { subCategory: category.name }],
    });
    if (productCount > 0) {
      return NextResponse.json(
        {
          success: false,
          message: `This category has ${productCount} product(s). Move or delete those products first.`,
        },
        { status: 409 }
      );
    }

    const children = await Category.find({ parent: category._id });
    if (children.length > 0) {
      await Category.deleteMany({ parent: category._id });
    }

    await Category.findByIdAndDelete(id);
    invalidateCategories();

    return NextResponse.json({ success: true, message: 'Category deleted' }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
