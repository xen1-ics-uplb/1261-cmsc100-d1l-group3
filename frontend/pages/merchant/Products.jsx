import { useState } from "react";
import MerchantLayout from "../../components/layouts/MerchantLayout";
import DataTable from "../../components/common/DataTables";
import Button from "../../components/common/Button";
import FormField from "../../components/common/FormField";

function Products({
  products,
  onAddProduct,
  onEditProduct,
  onNavigate
}) {
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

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
      productDescription: product.productDescription,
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
    alert("Please enter a valid price and stock quantity.");
    return;
    }

    const error = editingProduct
      ? await onEditProduct(editingProduct._id, productData)
      : await onAddProduct(productData);

    if (error) {
      alert(error); // keeps the form open so nothing is lost
      return;
    }

    setShowForm(false);
    setEditingProduct(null);
  }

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
      render: (product) =>
        "₱" + product.price.toLocaleString("en-PH")
    },
    { key: "unit", label: "Unit" },
    { key: "productQuantity", label: "Stock" },
    {
      key: "actions",
      label: "Action",
      render: (product) => (
        <Button
          variant="secondary"
          onClick={() => handleEdit(product)}
        >
          Edit
        </Button>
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
                type="number"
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
                type="number"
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
          <DataTable
            columns={columns}
            data={products}
          />
        )}
      </div>
    </MerchantLayout>
  );
}

export default Products;