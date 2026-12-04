import { useState } from "react";
import MerchantLayout from "../../components/layouts/MerchantLayout";
import DataTable from "../../components/common/DataTables";
import Button from "../../components/common/Button";
import FormField from "../../components/common/FormField";
import Modal from "../../components/common/Modal";
import Toast from "../../components/common/Toast";
import { formatMoney } from "../../utils/format";

function Products({
  products,
  onAddProduct,
  onEditProduct,
  onDeleteProduct,
  onNavigate
}) {
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [message, setMessage] = useState("");
  const [sortBy, setSortBy] = useState("productName");
  const [order, setOrder] = useState("asc");
  
  const [formData, setFormData] = useState({
    productName: "",
    productDescription: "",
    productType: 1,
    price: "",
    unit: "kg",
    productQuantity: ""
  });

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData({
      ...formData,
      [name]: value
    });
  }

  function handleAdd() {
    setEditingProduct(null);

    setFormData({
      productName: "",
      productDescription: "",
      productType: 1,
      price: "",
      unit: "kg",
      productQuantity: ""
    });

    setShowForm(true);
  }

  function handleEdit(product) {
    setEditingProduct(product);

    setFormData({
      productName: product.productName,
      productDescription: product.productDescription ?? "",
      productType: product.productType,
      price: product.price,
      unit: product.unit,
      productQuantity: product.productQuantity
    });

    setShowForm(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const productData = {
    productName: formData.productName,
    productDescription: formData.productDescription,
    productType: Number(formData.productType),
    price: Number(formData.price),
    unit: formData.unit,
    productQuantity: Number(formData.productQuantity)
  };

    if (
    !Number.isFinite(productData.price) ||
    productData.price <= 0 ||
    !Number.isInteger(productData.productQuantity) ||
    productData.productQuantity < 0
    ) {
      setMessage("Please enter a valid price and stock quantity.");
      return;
    }

    const error = editingProduct
      ? await onEditProduct(editingProduct._id, productData)
      : await onAddProduct(productData);

    if (error) {
      setMessage(error); // keeps the form open so nothing is lost
      return;
    }

    setShowForm(false);
    setEditingProduct(null);
  }

  async function handleDelete() {
    const product = deleting;
    setDeleting(null);
    const error = await onDeleteProduct(product._id);
    if (error) setMessage(error);
  }

  const sortedProducts = [...products].sort((a, b) => {
    const x = a[sortBy];
    const y = b[sortBy];
    const result = typeof x === "string" ? x.localeCompare(y) : x - y;
    return order === "asc" ? result : -result;
  });
    
  const columns = [
    { key: "productName", label: "Product" },
    {
      key: "productType",
      label: "Type",
      render: (product) =>
        product.productType === 1 ? "Crops" : "Poultry"
    },
    {
      key: "price",
      label: "Price",
      render: (product) => formatMoney(product.price)
    },
    { key: "unit", label: "Unit" },
    { key: "productQuantity", label: "Stock" },
    {
      key: "actions",
      label: "Action",
      render: (product) => (
        <div className="merchant-form-actions">
          <Button variant="secondary" onClick={() => handleEdit(product)}>Edit</Button>
          <Button variant="danger" onClick={() => setDeleting(product)}>Delete</Button>
        </div>
      )
    }
  ];

  return (
    <MerchantLayout
      activePage="products"
      onNavigate={onNavigate}
    >
      <div className="merchant-page">
        <div className="merchant-page-header">
          <h1>Products</h1>

          <Button onClick={handleAdd}>
            Add Product
          </Button>
        </div>

        {showForm ? (
          <div className="merchant-form">
            <h2>
              {editingProduct ? "Edit Product" : "Add Product"}
            </h2>

            <form onSubmit={handleSubmit}>
              <FormField
                label="Product name"
                name="productName"
                value={formData.productName}
                onChange={handleChange}
                required
              />

              <FormField
                label="Description"
                name="productDescription"
                value={formData.productDescription}
                onChange={handleChange}
                required
              />

              <div className="form-field">
                <label htmlFor="productType">Product Type</label>

                <select
                  id="productType"
                  name="productType"
                  value={formData.productType}
                  onChange={handleChange}
                >
                  <option value="1">Crops</option>
                  <option value="2">Poultry</option>
                </select>
              </div>

              <FormField
                label="Price"
                name="price"
                type="number" step="0.01" min="0.01"
                value={formData.price}
                onChange={handleChange}
                required
              />

              <div className="form-field">
                <label htmlFor="unit">Unit</label>

                <select
                  id="unit"
                  name="unit"
                  value={formData.unit}
                  onChange={handleChange}
                >
                  <option value="kg">kg</option>
                  <option value="tray">tray</option>
                  <option value="piece">piece</option>
                </select>
              </div>

              <FormField
                label="Available quantity"
                name="productQuantity"
                type="number" step="1" min="0"
                value={formData.productQuantity}
                onChange={handleChange}
                required
              />

              <div className="merchant-form-actions">
                <Button type="submit">
                  {editingProduct ? "Save Changes" : "Save Product"}
                </Button>

                <Button
                  variant="secondary"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        ) : (
          <>
            <div className="merchant-filter">
              <label htmlFor="productSort">Sort by:</label>
              <select id="productSort" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="productName">Name</option>
                <option value="productType">Type</option>
                <option value="price">Price</option>
                <option value="productQuantity">Stock</option>
              </select>
              <select aria-label="Sort order" value={order} onChange={(e) => setOrder(e.target.value)}>
                <option value="asc">Ascending</option>
                <option value="desc">Descending</option>
              </select>
            </div>
            <DataTable columns={columns} data={sortedProducts} />
          </>
        )}

        <Modal
          isOpen={deleting !== null}
          title="Delete Product"
          message={deleting ? `Delete ${deleting.productName}? This cannot be undone.` : ""}
          confirmLabel="Delete"
          confirmVariant="danger"
          onConfirm={handleDelete}
          onClose={() => setDeleting(null)}
        />
        <Toast message={message} type="error" onClose={() => setMessage("")} />
      </div>
    </MerchantLayout>
  );
}

export default Products;