import { useState } from 'react';
import { Alert } from '@mui/material';
import ProductForm from './ProductForm';
import { TabTitle } from './shared';

/*
 * ÜRÜN EKLE sekmesi (hocanın 5. maddesi: "add products")
 * Formun kendisi ProductForm.jsx'te (Edit ile ortak). Burada sadece başlık ve başarı mesajı var.
 * Fiyat, stok, kategori (fuar / mobilya), seçenekler ve fotoğraflar şirket tarafından belirlenir.
 */
export default function AddProductTab({ onChanged }) {
  const [success, setSuccess] = useState('');

  return (
    <>
      <TabTitle title="Add Product" subtitle="New products appear in the shop right after saving." />
      {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}
      <ProductForm
        onSaved={(p) => {
          setSuccess(`"${p.name}" was added to the shop.`);
          onChanged?.(); // üstteki özet kartları güncellensin (örn. düşük stok)
        }}
      />
    </>
  );
}
