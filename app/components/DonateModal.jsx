"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  RiCloseLine,
  RiHeartFill,
  RiLoader2Line,
  RiCheckboxCircleFill,
  RiErrorWarningLine,
} from "@remixicon/react";
import { toast } from "sonner";

export default function DonateModal({ isOpen, onClose }) {
  const [amount, setAmount] = useState("250");
  const [customAmount, setCustomAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState("idle"); // idle, processing, verifying, success, failed
  const [errorMessage, setErrorMessage] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    setPaymentStatus("idle");
    setAmount("250");
    setCustomAmount("");
    setLoading(false);
    setErrorMessage("");

    window.Motion?.stop?.();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
      window.Motion?.start?.();
    };
  }, [isOpen, onClose]);

  if (!isOpen || !mounted) return null;

  const handleQuickAmountClick = (value) => {
    setAmount(value);
    setCustomAmount("");
  };

  const handleCustomAmountChange = (e) => {
    const val = e.target.value;
    if (val === "" || /^[0-9]+$/.test(val)) {
      setCustomAmount(val);
      setAmount("");
    }
  };

  const getFinalAmount = () => {
    return amount ? parseInt(amount, 10) : parseInt(customAmount, 10) || 0;
  };

  const handlePay = async () => {
    const finalAmount = getFinalAmount();

    if (finalAmount < 10) {
      toast.error("Minimum donation amount is ₹10.");
      return;
    }

    setLoading(true);
    setPaymentStatus("processing");
    setErrorMessage("");

    try {
      const response = await fetch("/api/create-order", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: finalAmount * 100,
          currency: "INR",
          receipt: `donate_${Date.now()}`,
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        if (response.status === 401) {
          throw new Error(
            errData.error || "Authentication failed with payment gateway."
          );
        }
        throw new Error(errData.error || "Failed to initiate transaction.");
      }

      const orderData = await response.json();

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "Aditya Raul",
        description: "Support & Sponsorship",
        image: "/profile_photo_blue-bg.png",
        order_id: orderData.order_id,
        handler: async function (paymentResponse) {
          try {
            setLoading(true);
            setPaymentStatus("verifying");

            const verifyRes = await fetch("/api/verify-payment", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                razorpay_order_id: paymentResponse.razorpay_order_id,
                razorpay_payment_id: paymentResponse.razorpay_payment_id,
                razorpay_signature: paymentResponse.razorpay_signature,
              }),
            });

            const verifyData = await verifyRes.json();

            if (verifyRes.ok && verifyData.success) {
              setPaymentStatus("success");
              toast.success("Thank you! Payment verified successfully.");
            } else {
              setPaymentStatus("failed");
              setErrorMessage(verifyData.error || "Payment verification failed.");
              toast.error(verifyData.error || "Payment verification failed.");
            }
          } catch (err) {
            console.error("Verification error:", err);
            setPaymentStatus("failed");
            setErrorMessage("An error occurred during verification.");
            toast.error("Failed to verify signature.");
          } finally {
            setLoading(false);
          }
        },
        prefill: {
          name: "",
          email: "",
          contact: "",
        },
        notes: {
          address: "Razorpay Standard Checkout",
        },
        theme: {
          color: "#071324",
        },
        modal: {
          ondismiss: function () {
            setLoading(false);
            setPaymentStatus("idle");
            toast.warning("Payment cancelled by user.");
          },
        },
      };

      const rzp = new window.Razorpay(options);

      rzp.on("payment.failed", function (failedResponse) {
        console.error("Payment failed:", failedResponse.error);
        setPaymentStatus("failed");
        setErrorMessage(failedResponse.error.description || "Payment failed.");
        toast.error(`Payment failed: ${failedResponse.error.description}`);
      });

      rzp.open();
    } catch (err) {
      console.error("Checkout initialization error:", err);
      setPaymentStatus("failed");
      setErrorMessage(err.message || "Failed to initialize payment.");
      toast.error(err.message || "Something went wrong.");
      setLoading(false);
    }
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Support Aditya Raul"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="modal-backdrop fixed inset-0 z-[100] flex items-center justify-center bg-black/78 backdrop-blur-sm p-4"
    >
      <div className="modal-panel relative w-full max-w-md bg-[#0c1d34] text-[#edf3fb] border border-[rgba(146,178,224,0.22)] p-7 sm:p-9 space-y-6">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 h-9 w-9 flex items-center justify-center text-[#92a7c4] hover:text-[#edf3fb] transition-colors cursor-pointer"
          aria-label="Close modal"
        >
          <RiCloseLine size={22} />
        </button>

        {paymentStatus === "success" ? (
          <div className="text-center py-6 space-y-4 flex flex-col items-center">
            <div className="w-14 h-14 border border-[#64dfd2]/50 text-[#64dfd2] rounded-full flex items-center justify-center">
              <RiCheckboxCircleFill size={30} />
            </div>
            <h3 className="font-display text-3xl font-light">Thank you</h3>
            <p className="text-[#92a7c4] max-w-xs text-sm leading-relaxed">
              Your contribution of ₹{getFinalAmount()} is verified and deeply
              appreciated.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-4 w-full min-h-[46px] rounded-full bg-[#64dfd2] text-[#061320] font-medium text-sm hover:bg-[#edf3fb] transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        ) : paymentStatus === "failed" ? (
          <div className="text-center py-6 space-y-4 flex flex-col items-center">
            <div className="w-14 h-14 border border-red-400/40 text-red-400 rounded-full flex items-center justify-center">
              <RiErrorWarningLine size={30} />
            </div>
            <h3 className="font-display text-3xl font-light">Payment failed</h3>
            <p className="text-[#a39d94] max-w-xs text-sm leading-relaxed">
              {errorMessage || "We could not complete your transaction."}
            </p>
            <div className="flex gap-3 w-full mt-4">
              <button
                type="button"
                onClick={() => {
                  setPaymentStatus("idle");
                  setErrorMessage("");
                }}
                className="flex-1 min-h-[44px] rounded-full border border-white/22 text-sm hover:border-white/50 transition-colors cursor-pointer"
              >
                Try again
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 min-h-[44px] rounded-full bg-[#f2efe9] text-[#0b0c0e] text-sm font-medium cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="space-y-2 pr-8">
              <div className="flex items-center gap-2.5 text-[#64dfd2]">
                <RiHeartFill size={18} aria-hidden="true" />
                <span className="font-mono-meta text-[0.7rem] uppercase tracking-[0.08em]">
                  Patronage
                </span>
              </div>
              <h3 className="font-display text-[2rem] leading-tight font-light">
                Support my work
              </h3>
              <p className="text-[#92a7c4] text-sm leading-relaxed">
                If my open-source projects, articles, or photographs have been
                useful to you, a small tip helps keep them running.
              </p>
            </div>

            <div className="space-y-2.5">
              <span className="block font-mono-meta text-[0.68rem] uppercase tracking-[0.08em] text-[#a39d94]">
                Select amount
              </span>
              <div className="grid grid-cols-4 gap-2">
                {["100", "250", "500", "1000"].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => handleQuickAmountClick(val)}
                    className={`min-h-[42px] text-sm font-mono-meta border transition-colors cursor-pointer ${
                      amount === val
                        ? "bg-[#64dfd2] text-[#061320] border-[#64dfd2] font-medium"
                        : "bg-transparent text-[#edf3fb] border-[rgba(146,178,224,0.24)] hover:border-[#64dfd2]/60"
                    }`}
                  >
                    ₹{val}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="custom-amount"
                className="block font-mono-meta text-[0.68rem] uppercase tracking-[0.08em] text-[#a39d94]"
              >
                Or enter custom amount
              </label>
              <div className="relative">
                <span className="absolute left-0 top-1/2 -translate-y-1/2 text-[#a39d94] font-mono-meta text-sm">
                  ₹
                </span>
                <input
                  id="custom-amount"
                  type="text"
                  inputMode="numeric"
                  placeholder="250"
                  value={customAmount}
                  onChange={handleCustomAmountChange}
                  className="editorial-input !pl-5 font-mono-meta"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handlePay}
              disabled={loading || getFinalAmount() < 1}
              className="w-full min-h-[48px] rounded-full bg-[#64dfd2] text-[#061320] font-medium text-sm flex items-center justify-center gap-2 hover:bg-[#edf3fb] transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {loading ? (
                <>
                  <RiLoader2Line size={18} className="animate-spin" />
                  <span>
                    {paymentStatus === "verifying"
                      ? "Verifying..."
                      : "Initializing..."}
                  </span>
                </>
              ) : (
                <span>Pay ₹{getFinalAmount() || "0"}</span>
              )}
            </button>
          </>
        )}
      </div>
    </div>,
    document.body
  );
}
