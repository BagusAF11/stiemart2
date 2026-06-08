// ============================================================
// Payment Gateway
// ------------------------------------------------------------
// Slot integrasi payment gateway dikosongkan. Untuk produksi,
// hubungkan ke penyedia pembayaran (mis. Midtrans, Xendit, Stripe)
// di fungsi `createPaymentSession` di bawah ini.
// ============================================================

export interface PaymentMethod {
  code: string
  name: string
  description: string
}

export const paymentMethods: PaymentMethod[] = [
  {
    code: "va",
    name: "Virtual Account",
    description: "BCA, BNI, BRI, Mandiri",
  },
  {
    code: "ewallet",
    name: "E-Wallet",
    description: "GoPay, OVO, DANA, ShopeePay",
  },
  {
    code: "transfer",
    name: "Transfer Bank Manual",
    description: "Konfirmasi manual setelah transfer",
  },
  {
    code: "cod",
    name: "Bayar di Tempat (COD)",
    description: "Bayar tunai saat barang diterima",
  },
]

export interface PaymentResult {
  success: boolean
  reference: string
  message: string
}

/**
 * SLOT API PAYMENT GATEWAY — KOSONG
 *
 * Ganti isi fungsi ini dengan panggilan ke payment gateway sebenarnya.
 * Contoh (Midtrans/Xendit):
 *   const res = await fetch("https://api.payment.example/charge", {
 *     method: "POST",
 *     headers: { Authorization: `Bearer ${process.env.PAYMENT_API_KEY}` },
 *     body: JSON.stringify({ amount, method, orderId }),
 *   })
 *   return await res.json()
 */
export async function createPaymentSession(params: {
  orderId: string
  amount: number
  method: string
}): Promise<PaymentResult> {
  // TODO: integrasikan API payment gateway di sini.
  // Untuk sekarang, kembalikan hasil simulasi agar alur dapat diuji.
  await new Promise((r) => setTimeout(r, 800))
  return {
    success: true,
    reference: `PAY-${params.orderId}-${Date.now().toString().slice(-6)}`,
    message:
      "Pembayaran disimulasikan (API gateway belum terhubung). Hubungkan API di lib/payment.ts.",
  }
}
