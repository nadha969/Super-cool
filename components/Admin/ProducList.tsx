"use client";

import { useState } from "react";
import {
  Trash2,
  Loader2,
  Package,
  X,
  Pencil,
  Save,
  Plus,
  Search,
} from "lucide-react";
import { useEffect,  } from "react";
export default function ProductList({
  products,
  brands,
  categories,
}: any) {
  const [list, setList] = useState(products || []);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [selected, setSelected] = useState<any | null>(null);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [brandFilter, setBrandFilter] = useState("all");

  const openModal = (item: any) => {
  setSelected({
  ...item,
  hidden: item.hidden || false,
  outOfStock: item.outOfStock || false,
  images:
    item.images?.length
      ? item.images
      : item.image
      ? [item.image]
      : [],
});

  setEditing(false);
};

  const closeModal = () => {
    setSelected(null);
    setEditing(false);
  };

  const handleDelete = async (
    slug: string,
    name: string
  ) => {
    const confirmed = window.confirm(
      `Delete "${name}" ?`
    );
    if (!confirmed) return;

    try {
      setLoadingId(slug);

      const res = await fetch(
        `/api/products/${slug}`,
        {
          method: "DELETE",
        }
      );

      if (res.ok) {
        setList((prev: any) =>
          prev.filter(
            (item: any) => item.slug !== slug
          )
        );

        if (selected?.slug === slug) {
          closeModal();
        }
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingId(null);
    }
  };

 const handleSave = async () => {
  try {
    setSaving(true);

    const payload = {
      ...selected,
      image: selected.images?.[0] || "",
      outOfStock: selected.outOfStock || false,
};

console.log("SAVE PAYLOAD:", payload);

    const res = await fetch(
      `/api/products/${selected.slug}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );

    if (res.ok) {
      setList((prev: any) =>
        prev.map((item: any) =>
          item.slug === selected.slug
            ? payload
            : item
        )
      );

      setSelected(payload);

      setEditing(false);
    }
  } catch (error) {
    console.error(error);
  } finally {
    setSaving(false);
  }
};

  const updateBullet = (
    index: number,
    value: string
  ) => {
    const updated = [
      ...(selected.description?.bullets || []),
    ];

    updated[index] = value;

    setSelected({
      ...selected,
      description: {
        ...selected.description,
        bullets: updated,
      },
    });
  };

  const addBullet = () => {
    setSelected({
      ...selected,
      description: {
        ...selected.description,
        bullets: [
          ...(selected.description?.bullets ||
            []),
          "",
        ],
      },
    });
  };

  const removeBullet = (index: number) => {
    const updated = (
      selected.description?.bullets || []
    ).filter(
      (_: any, i: number) => i !== index
    );

    setSelected({
      ...selected,
      description: {
        ...selected.description,
        bullets: updated.length
          ? updated
          : [""],
      },
    });
  };

  // pagination
  const [currentPage, setCurrentPage] = useState(1);
const productsPerPage = 10;

const filteredProducts = list.filter((item: any) => {
  const term = search.trim().toLowerCase();
  const matchesSearch = !term || [item.name, item.brand, item.category, item.slug]
    .some((value) => String(value || "").toLowerCase().includes(term));
  const matchesBrand = brandFilter === "all" || String(item.brand || "").toLowerCase() === brandFilter.toLowerCase();
  return matchesSearch && matchesBrand;
});
const totalPages = Math.ceil(filteredProducts.length / productsPerPage);
const startIndex = (currentPage - 1) * productsPerPage;

const currentProducts = filteredProducts.slice(
  startIndex,
  startIndex + productsPerPage
);

useEffect(() => {
  setCurrentPage(1);
}, [search, brandFilter]);

useEffect(() => {
  setCurrentPage((page) => Math.min(page, Math.max(1, totalPages)));
}, [totalPages]);

  return (
    <div className="w-full max-w-7xl mx-auto">
      {/* Table Card */}
      <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
        <div className="px-6 py-5 border-b bg-gradient-to-r from-slate-50 to-white">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <label className="relative block flex-1 sm:max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search products, brands, or categories..."
                aria-label="Search products"
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              />
            </label>
            <select
              value={brandFilter}
              onChange={(event) => setBrandFilter(event.target.value)}
              aria-label="Filter products by brand"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
            >
              <option value="all">All brands</option>
              {(brands || []).map((brand: any) => (
                <option key={brand._id || brand.name} value={brand.name}>{brand.name}</option>
              ))}
            </select>
          </div>
          {/* <h2 className="text-xl font-bold text-slate-800">
            Product Management
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            View, edit and manage products
          </p> */}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px]">
            <thead className="bg-slate-50 border-b">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Product
                </th>

                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Brand
                </th>

                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Category
                </th>

                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Price
                </th>
                
                   <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
  Status
</th>

                <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredProducts.length > 0 ? (
               currentProducts.map((item: any) => (
                  <tr
                    key={item._id}
                    onClick={() =>
                      openModal(item)
                    }
                    className="hover:bg-blue-50/40 cursor-pointer transition"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-xl bg-slate-100 text-slate-500">
                          <Package className="w-4 h-4" />
                        </div>

                        <span className="font-semibold text-slate-800">
                          {item.name}
                        </span>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {item.brand}
                    </td>

                    <td className="px-6 py-4">
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
                        {item.category}
                      </span>
                    </td>

                    <td className="px-6 py-4 font-medium text-slate-700">
                     {item.price || "-"}
                    </td>
<td className="px-6 py-4">
  {item.outOfStock ? (
    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-600">
      Out of Stock
    </span>
  ) : (
    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-600">
      Available
    </span>
  )}
</td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(
                            item.slug,
                            item.name
                          );
                        }}
                        disabled={
                          loadingId ===
                          item.slug
                        }
                        className="inline-flex items-center justify-center p-2 rounded-xl text-red-500 hover:bg-red-50 transition disabled:opacity-50"
                      >
                        {loadingId ===
                        item.slug ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-12 text-center text-slate-400"
                  >
                    No products match your search or selected brand.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
{/* Pagination */}
{filteredProducts.length > 0 && (
  <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
    <p className="text-sm text-gray-500">
      Showing {startIndex + 1}–
      {Math.min(startIndex + productsPerPage, filteredProducts.length)} of{" "}
      {filteredProducts.length} products
    </p>

    <div className="flex flex-wrap items-center gap-2">
      <button
        onClick={() =>
          setCurrentPage((page) => Math.max(1, page - 1))
        }
        disabled={currentPage === 1}
        className="rounded-lg border border-gray-300 px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
      >
        Previous
      </button>

      {Array.from({ length: totalPages }, (_, i) => i + 1).map(
        (page) => (
          <button
            key={page}
            onClick={() => setCurrentPage(page)}
            className={`min-w-10 rounded-lg border px-3 py-2 text-sm ${
              currentPage === page
                ? "border-blue-600 bg-blue-600 text-white"
                : "border-gray-300 text-gray-700 hover:bg-gray-50"
            }`}
          >
            {page}
          </button>
        )
      )}

      <button
        onClick={() =>
          setCurrentPage((page) => Math.min(totalPages, page + 1))
        }
        disabled={currentPage === totalPages}
        className="rounded-lg border border-gray-300 px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
      >
        Next
      </button>
    </div>
  </div>
)}
      {/* Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-5xl bg-white rounded-3xl shadow-2xl max-h-[95vh] overflow-y-auto relative">
            {/* Header */}
            <div className="sticky top-0 bg-white border-b px-8 py-5 flex items-center justify-between rounded-t-3xl z-10">
              <div>
                <h3 className="text-2xl font-bold text-slate-800">
                  Product Details
                </h3>
                <p className="text-sm text-slate-500">
                  Manage product
                  information
                </p>
              </div>

              <div className="flex items-center gap-3">
                {!editing ? (
                  <button
                    onClick={() =>
                      setEditing(true)
                    }
                    className="px-4 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition flex items-center gap-2"
                  >
                    <Pencil className="w-4 h-4" />
                    Edit
                  </button>
                ) : (
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="px-4 py-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 transition flex items-center gap-2 disabled:opacity-60"
                  >
                    {saving ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    Save
                  </button>
                )}

                <button
                  onClick={closeModal}
                  className="p-2 rounded-xl hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="p-8 space-y-8">
              {/* Images */}
<div>
  <label className="text-sm font-semibold text-slate-700 block mb-3">
    Product Images
  </label>

  <div className="flex flex-wrap gap-4">
    {(
      selected.images?.length
        ? selected.images
        : selected.image
        ? [selected.image]
        : []
    ).map((img: any, index: number) => {
const src =
  typeof img === "string"
    ? img
    : img?.preview || img?.url || "";
          return (
        <div
          key={index}
          className="relative w-28 h-28 rounded-2xl overflow-hidden border bg-slate-50 group"
        >
          <img
            src={src}
            alt={`product-${index}`}
            className="w-full h-full object-contain p-2"
          />

          {/* Remove Button */}
          {editing && (
            <button
              onClick={() => {
                const updated = [
                  ...(selected.images || [])
                ];

                updated.splice(index, 1);

                setSelected({
                  ...selected,
                  images: updated,
                });
              }}
              className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      );
    })}
  </div>

  {/* Upload from device (NEW) */}
  {editing && (
    <div className="mt-4">
      <input
        type="file"
        accept="image/*"
        multiple
        className="w-full border border-slate-200 p-3 rounded-xl"
      onChange={async (e) => {
  if (!e.target.files) return;

  try {
    const formData = new FormData();

    Array.from(e.target.files).forEach((file) => {
      formData.append("files", file);
    });

    const res = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();

    setSelected({
      ...selected,
      images: [
        ...(selected.images || []),
        ...data.images,
      ],
    });
  } catch (error) {
    console.log(error);
  }
}}
      />

      <p className="text-xs text-slate-400 mt-2">
        Select images from your device
      </p>
    </div>
  )}
</div>
              {/* Top Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Field label="Product Name">
                  <InputField
                    editing={editing}
                    value={selected.name}
                    onChange={(
                      v: string
                    ) =>
                      setSelected({
                        ...selected,
                        name: v,
                      })
                    }
                  />
                </Field>

                <Field label="Price">
                  <InputField
                    editing={editing}
                    value={selected.price}
                    onChange={(
                      v: string
                    ) =>
                      setSelected({
                        ...selected,
                        price: v,
                      })
                    }
                  />
                </Field>

       <Field label="Product Status">
  {editing ? (
    <div className="space-y-3">

      {/* Hide Product */}
      <label className="flex items-center gap-3">
        <input
          type="checkbox"
          checked={selected.hidden || false}
          onChange={(e) =>
            setSelected({
              ...selected,
              hidden: e.target.checked,
            })
          }
        />
        <span>Hide Product</span>
      </label>

      {/* Out of Stock */}
      <label className="flex items-center gap-3">
        <input
          type="checkbox"
          checked={selected.outOfStock || false}
          onChange={(e) =>
            setSelected({
              ...selected,
              outOfStock: e.target.checked,
            })
          }
        />
        <span>Out of Stock</span>
      </label>

    </div>
  ) : (
    <ReadOnlyText
      value={
        selected.outOfStock
          ? "Out of Stock"
          : selected.hidden
          ? "Hidden"
          : "Available"
      }
    />
  )}
</Field>
                          <Field label="Discount">
            <InputField
              editing={editing}
              value={selected.discount}
              onChange={(v: string) =>
                setSelected({
                  ...selected,
                  discount: v,
                })
              }
            />
          </Field>

                <Field label="Brand">
                  {editing ? (
                    <select
                      value={
                        selected.brand
                      }
                      onChange={(e) =>
                        setSelected({
                          ...selected,
                          brand:
                            e.target
                              .value,
                        })
                      }
                      className="w-full border border-slate-200 p-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {brands.map(
                        (b: any) => (
                          <option
                            key={b._id}
                            value={
                              b.slug
                            }
                          >
                            {b.name}
                          </option>
                        )
                      )}
                    </select>
                  ) : (
                    <ReadOnlyText
                      value={
                        selected.brand
                      }
                    />
                  )}
                </Field>

                <Field label="Category">
                  {editing ? (
                    <select
                      value={
                        selected.category
                      }
                      onChange={(e) =>
                        setSelected({
                          ...selected,
                          category:
                            e.target
                              .value,
                        })
                      }
                      className="w-full border border-slate-200 p-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {categories.map(
                        (c: any) => (
                          <option
                            key={c._id}
                            value={
                              c.slug
                            }
                          >
                            {c.name}
                          </option>
                        )
                      )}
                    </select>
                  ) : (
                    <ReadOnlyText
                      value={
                        selected.category
                      }
                    />
                  )}
                </Field>
              </div>

              {/* Description */}
              <Field label="Description Paragraph 1">
                <TextAreaField
                  editing={editing}
                  value={
                    selected
                      .description
                      ?.paragraph1
                  }
                  onChange={(
                    v: string
                  ) =>
                    setSelected({
                      ...selected,
                      description:
                        {
                          ...selected.description,
                          paragraph1:
                            v,
                        },
                    })
                  }
                />
              </Field>

              <Field label="Description Paragraph 2">
                <TextAreaField
                  editing={editing}
                  value={
                    selected
                      .description
                      ?.paragraph2
                  }
                  onChange={(
                    v: string
                  ) =>
                    setSelected({
                      ...selected,
                      description:
                        {
                          ...selected.description,
                          paragraph2:
                            v,
                        },
                    })
                  }
                />
              </Field>

              {/* Bullet Points */}
              <div>
                <label className="text-sm font-semibold text-slate-700 block mb-3">
                  Bullet Points
                </label>

                <div className="space-y-3">
                  {(
                    selected
                      .description
                      ?.bullets || []
                  ).map(
                    (
                      bullet: string,
                      index: number
                    ) => (
                      <div
                        key={index}
                        className="flex gap-2"
                      >
                        {editing ? (
                          <>
                            <input
                              type="text"
                              value={
                                bullet
                              }
                              onChange={(
                                e
                              ) =>
                                updateBullet(
                                  index,
                                  e
                                    .target
                                    .value
                                )
                              }
                              className="w-full border border-slate-200 p-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                            />

                            <button
                              onClick={() =>
                                removeBullet(
                                  index
                                )
                              }
                              className="px-4 rounded-xl bg-red-100 text-red-600 hover:bg-red-200"
                            >
                              ✕
                            </button>
                          </>
                        ) : (
                          <div className="w-full p-3 rounded-xl bg-slate-50 text-slate-700">
                            • {bullet}
                          </div>
                        )}
                      </div>
                    )
                  )}
                </div>

                {editing && (
                  <button
                    onClick={addBullet}
                    className="mt-4 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-sm font-medium flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Add Bullet
                  </button>
                )}
              </div>
            </div>
            
          </div>
        </div>
      )}
    </div>
  );
}

/* Reusable Components */

function Field({
  label,
  children,
}: any) {
  return (
    <div>
      <label className="block text-sm font-semibold text-slate-700 mb-2">
        {label}
      </label>
      {children}
    </div>
  );
}

function InputField({
  editing,
  value,
  onChange,
}: any) {
  return editing ? (
    <input
      type="text"
      value={value || ""}
      onChange={(e) =>
        onChange(e.target.value)
      }
      className="w-full border border-slate-200 p-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
    />
  ) : (
    <ReadOnlyText value={value} />
  );
}

function TextAreaField({
  editing,
  value,
  onChange,
}: any) {
  return editing ? (
    <textarea
      value={value || ""}
      onChange={(e) =>
        onChange(e.target.value)
      }
      className="w-full border border-slate-200 p-3 rounded-xl h-32 resize-none outline-none focus:ring-2 focus:ring-blue-500"
    />
  ) : (
    <div className="p-3 rounded-xl bg-slate-50 text-slate-700 whitespace-pre-line">
      {value || "-"}
    </div>
  );
}

function ReadOnlyText({
  value,
}: any) {
  return (
    <div className="p-3 rounded-xl bg-slate-50 text-slate-700">
      {value || "-"}
    </div>
  );
}
