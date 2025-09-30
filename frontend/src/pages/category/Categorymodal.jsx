import React from "react";
import { useFormik } from "formik";
import { categoryValidationSchema } from "../../component/formikvalidation/Validationschema";

const CategoryModal = ({ isOpen, onClose, onSubmit, initialData }) => {
  if (!isOpen) return null;

  const formik = useFormik({
    initialValues: {
      name: initialData?.name || "",
      image: initialData?.image || "",
    },
    validationSchema: categoryValidationSchema,
    enableReinitialize: true, // important for edit mode
    onSubmit: (values) => {
      onSubmit(values);
    },
  });

  const previewImage =
    formik.values.image instanceof File
      ? URL.createObjectURL(formik.values.image)
      : formik.values.image
      ? `${import.meta.env.VITE_BACKEND_URL}/uploads/${formik.values.image}`
      : null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg w-96 relative">
        <h2 className="text-xl font-bold mb-4">Add / Edit Category</h2>

        <form onSubmit={formik.handleSubmit}>
          <label className="block mb-2">Category Name</label>
          <input
            type="text"
            name="name"
            value={formik.values.name}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            className="w-full border px-3 py-2 rounded mb-2"
            placeholder="Enter category name"
          />
          {formik.touched.name && formik.errors.name && (
            <p className="text-red-500 text-sm mb-2">{formik.errors.name}</p>
          )}

          <label className="block mb-2">Category Image</label>
          <input
            type="file"
            accept="image/*"
            name="image"
            onChange={(e) =>
              formik.setFieldValue("image", e.currentTarget.files[0])
            }
            className="w-full border px-3 py-2 rounded mb-2"
          />
          {formik.touched.image && formik.errors.image && (
            <p className="text-red-500 text-sm mb-2">{formik.errors.image}</p>
          )}

          {previewImage && (
            <div className="mb-4">
              <img
                src={previewImage}
                alt="Selected Category"
                className="w-full h-40 object-contain rounded border"
              />
            </div>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="bg-gray-300 px-4 py-2 rounded"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-blue-600 text-white px-4 py-2 rounded"
            >
              Submit
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CategoryModal;
