'use client';

import { Fragment, useEffect, useState } from 'react';
import AdminLayout from '@/components/AdminLayout';
import { CornerDownRight, Edit2, ImagePlus, Loader2, Plus, Save, Tag, Trash2, X } from 'lucide-react';
import { showSuccess, showError, confirmAction } from '@/components/ToastUtils';

const emptyForm = { name: '', description: '', parentId: '', image: '' };

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/categories');
      const data = await response.json();
      if (data.success) {
        setCategories(data.categories || []);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    } finally {
      setLoading(false);
    }
  };

  const topCategories = categories.filter((c) => !c.parent);
  const editingCategory = categories.find((c) => c._id === editingId);
  const editingHasChildren = editingCategory
    ? categories.some((c) => String(c.parent) === String(editingCategory._id))
    : false;

  const parentOptions = topCategories.filter((c) => c._id !== editingId);

  const resetForm = () => {
    setFormData(emptyForm);
    setEditingId(null);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    try {
      const uploadData = new FormData();
      uploadData.append('image', file);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: uploadData,
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'ইমেজ আপলোড ব্যর্থ হয়েছে');
      }

      setFormData((prev) => ({ ...prev, image: data.url }));
    } catch (error) {
      showError(error.message);
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      showError('ক্যাটাগরির নাম আবশ্যক');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: formData.name,
        description: formData.description,
        parentId: formData.parentId || null,
        image: formData.image,
      };
      const response = await fetch(editingId ? `/api/categories/${editingId}` : '/api/categories', {
        method: editingId ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('adminToken')}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'ক্যাটাগরি সংরক্ষণ ব্যর্থ');
      }

      resetForm();
      await fetchCategories();
    } catch (error) {
      showError(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (category) => {
    setEditingId(category._id);
    setFormData({
      name: category.name || '',
      description: category.description || '',
      parentId: category.parent ? String(category.parent) : '',
      image: category.image || '',
    });
  };

  const startAddSub = (parent) => {
    setEditingId(null);
    setFormData({ name: '', description: '', parentId: String(parent._id), image: '' });
  };

  const handleDelete = async (category) => {
    const ok = await confirmAction(`ক্যাটাগরি "${category.name}" ডিলিট করবেন?`);
    if (!ok) return;

    try {
      const response = await fetch(`/api/categories/${category._id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('adminToken')}`,
        },
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Category delete failed');
      }

      if (editingId === category._id) resetForm();
      await fetchCategories();
      showSuccess('Category deleted successfully');
    } catch (error) {
      showError(error.message);
    }
  };

  const renderRow = (category, isSub = false) => (
    <tr key={category._id} className="border-b border-gray-100 hover:bg-gray-50/50 transition">
      <td className={`px-4 py-3 font-medium text-gray-900 ${isSub ? 'pl-10' : ''}`}>
        <span className="inline-flex items-center gap-2">
          {isSub && <CornerDownRight size={14} className="text-gray-400" />}
          {!isSub && category.image ? (
            <span className="w-9 h-9 rounded-lg border border-gray-200 overflow-hidden bg-gray-50 shrink-0 p-0.5">
              <img src={category.image} alt={category.name} className="w-full h-full object-cover rounded-md" />
            </span>
          ) : (
            !isSub && <Tag size={15} className="text-orange-500 shrink-0" />
          )}
          {category.name}
          {isSub && (
            <span className="ml-1 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-orange-700 bg-orange-50 rounded">
              Sub
            </span>
          )}
        </span>
      </td>
      <td className="px-4 py-3 text-gray-500">{category.description || 'No description'}</td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-1">
          {!isSub && (
            <button
              type="button"
              onClick={() => startAddSub(category)}
              className="p-1.5 text-green-600 hover:bg-green-50 rounded transition"
              title="Add subcategory"
            >
              <Plus size={15} />
            </button>
          )}
          <button
            type="button"
            onClick={() => startEdit(category)}
            className="p-1.5 text-orange-600 hover:bg-orange-50 rounded transition"
            title="Edit"
          >
            <Edit2 size={15} />
          </button>
          <button
            type="button"
            onClick={() => handleDelete(category)}
            className="p-1.5 text-red-600 hover:bg-red-50 rounded transition"
            title="Delete"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </td>
    </tr>
  );

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Categories</h1>
          <p className="text-sm text-gray-500 mt-1">
            Create, edit, and manage product categories and subcategories (two levels max).
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-6">
          <form onSubmit={handleSubmit} className="bg-white rounded-lg border border-slate-200 p-5 h-fit space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
              <Tag size={18} className="text-orange-600" />
              <h2 className="font-semibold text-gray-900">{editingId ? 'Edit Category' : 'New Category'}</h2>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none"
                placeholder="Example: Electronics"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Parent Category</label>
              <select
                value={formData.parentId}
                onChange={(e) => setFormData((prev) => ({ ...prev, parentId: e.target.value }))}
                disabled={editingHasChildren}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none bg-white disabled:bg-gray-50 disabled:text-gray-400"
              >
                <option value="">— None (top-level category) —</option>
                {parentOptions.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              {editingHasChildren && (
                <p className="text-xs text-amber-600 mt-1.5">
                  This category has subcategories, so it must remain top-level.
                </p>
              )}
              {formData.parentId && !editingHasChildren && (
                <p className="text-xs text-gray-400 mt-1.5">
                  Selecting a parent makes this a subcategory.
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none resize-none"
                rows={3}
                placeholder="Optional"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Category Image <span className="text-gray-400 font-normal">(homepage slider)</span>
              </label>

              {formData.image ? (
                <div className="flex items-center gap-3">
                  <div className="w-20 h-20 rounded-xl border border-gray-200 overflow-hidden bg-gray-50 shrink-0 p-1">
                    <img
                      src={formData.image}
                      alt="Category preview"
                      className="w-full h-full object-cover rounded-lg"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="inline-flex items-center gap-2 px-3 py-2 border border-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition cursor-pointer text-sm">
                      {uploadingImage ? <Loader2 size={14} className="animate-spin" /> : <ImagePlus size={14} />}
                      {uploadingImage ? 'Uploading...' : 'Change Image'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleImageUpload}
                        disabled={uploadingImage}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => setFormData((prev) => ({ ...prev, image: '' }))}
                      className="inline-flex items-center gap-2 px-3 py-2 border border-red-200 text-red-600 rounded-lg font-semibold hover:bg-red-50 transition text-sm"
                    >
                      <Trash2 size={14} />
                      Remove
                    </button>
                  </div>
                </div>
              ) : (
                <label
                  className={`flex flex-col items-center justify-center gap-2 h-28 border-2 border-dashed rounded-xl cursor-pointer transition ${
                    uploadingImage
                      ? 'border-orange-300 bg-orange-50/50'
                      : 'border-gray-200 hover:border-orange-300 hover:bg-orange-50/40'
                  }`}
                >
                  {uploadingImage ? (
                    <Loader2 size={22} className="animate-spin text-orange-500" />
                  ) : (
                    <ImagePlus size={22} className="text-gray-400" />
                  )}
                  <span className="text-xs text-gray-500 font-medium">
                    {uploadingImage ? 'Uploading...' : 'Click to upload slider image'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageUpload}
                    disabled={uploadingImage}
                  />
                </label>
              )}
            </div>

            <div className="flex gap-3 pt-2">
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2.5 border border-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition inline-flex items-center gap-2"
                >
                  <X size={16} />
                  Cancel
                </button>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 px-4 py-2.5 bg-orange-600 text-white rounded-lg font-semibold hover:bg-orange-700 transition disabled:opacity-50 inline-flex items-center justify-center gap-2"
              >
                {submitting ? <Loader2 size={16} className="animate-spin" /> : editingId ? <Save size={16} /> : <Plus size={16} />}
                {editingId ? 'Save Changes' : formData.parentId ? 'Create Subcategory' : 'Create Category'}
              </button>
            </div>
          </form>

          <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
            {loading ? (
              <div className="h-64 flex items-center justify-center">
                <Loader2 size={28} className="animate-spin text-orange-600" />
              </div>
            ) : categories.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Name</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Description</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topCategories.map((category) => {
                      const subs = categories.filter((c) => String(c.parent) === String(category._id));
                      return (
                        <Fragment key={category._id}>
                          {renderRow(category)}
                          {subs.map((sub) => renderRow(sub, true))}
                        </Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12">
                <Tag size={44} className="mx-auto text-gray-300 mb-3" />
                <p className="text-gray-500 text-sm">No categories yet. Create one to publish products under it.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
