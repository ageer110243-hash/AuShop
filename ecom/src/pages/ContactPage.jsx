import React, { useState } from "react";
import { FaPhoneAlt, FaEnvelope, FaMapMarkerAlt, FaPaperPlane } from "react-icons/fa";
import { useToast } from "../context/ToastContext";
import { apiRequest } from "../utils/apiClient";

const CONTACT_INFO = [
  { icon: FaPhoneAlt, title: "Call Us", line1: "Mon - Sat (9:00 AM - 9:00 PM)", line2: "+92 300 1234567" },
  { icon: FaEnvelope, title: "Email Us", line1: "We reply within 24 hours", line2: "ageer110243@gmail.com" },
  { icon: FaMapMarkerAlt, title: "Visit Us", line1: "Main Boulevard, Commercial Area", line2: "Hala, Sindh, Pakistan" },
];

export default function ContactPage() {
  const { showToast } = useToast();
  const [formData, setFormData] = useState({ name: "", email: "", subject: "", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  // Actually persists the message on the backend (POST /api/contact) —
  // saved in MySQL and visible to the admin under Admin > Messages,
  // instead of just showing a fake success toast.
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) return;

    setIsSubmitting(true);
    try {
      await apiRequest("/contact", { method: "POST", body: formData });
      showToast("Thank you! Your message has been sent successfully. 📩", "success");
      setFormData({ name: "", email: "", subject: "", message: "" });
    } catch (err) {
      showToast(err.message || "Could not send your message — please try again", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="bg-brand-50 rounded-card p-8 md:p-12 text-center border border-brand-100 mb-12">
        <span className="bg-brand-500 text-white text-[10px] font-black px-4 py-1.5 rounded-pill tracking-widest uppercase inline-block mb-3">
          Get In Touch
        </span>
        <h1 className="text-3xl md:text-5xl font-black text-gray-900 tracking-tight mb-3">We're Here to Help!</h1>
        <p className="text-gray-600 max-w-xl mx-auto text-sm leading-relaxed">
          Have a question about an order, product, or anything else? Send us a message and our support
          team will reply as soon as possible.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="space-y-4">
          {CONTACT_INFO.map(({ icon: Icon, title, line1, line2 }) => (
            <div key={title} className="bg-white p-6 rounded-card border border-gray-100 shadow-soft flex items-start gap-4">
              <div className="p-3.5 bg-brand-50 text-brand-500 rounded-2xl shrink-0">
                <Icon className="text-lg" />
              </div>
              <div>
                <h3 className="font-extrabold text-gray-900 text-sm">{title}</h3>
                <p className="text-xs text-gray-500 mt-0.5">{line1}</p>
                <p className="text-xs font-bold text-brand-500 mt-1">{line2}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-2 bg-white p-6 md:p-8 rounded-card border border-gray-100 shadow-soft">
          <h2 className="text-xl font-black text-gray-900 mb-6">Send Us a Message</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <TextField label="Your Name" name="name" value={formData.name} onChange={handleChange} placeholder="John Doe" required />
              <TextField label="Your Email" name="email" type="email" value={formData.email} onChange={handleChange} placeholder="john@example.com" required />
            </div>

            <TextField
              label="Subject"
              name="subject"
              value={formData.subject}
              onChange={handleChange}
              placeholder="Order Query, Support, Feedback..."
            />

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">Message</label>
              <textarea
                rows="5"
                name="message"
                value={formData.message}
                onChange={handleChange}
                placeholder="How can we help you today?"
                className="w-full p-3.5 bg-gray-50/60 border border-gray-200 rounded-2xl text-xs text-gray-800 focus:outline-none focus:border-brand-500 focus:bg-white transition duration-200"
                required
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-brand-500 hover:bg-brand-600 disabled:opacity-60 text-white font-bold px-8 py-3.5 rounded-2xl text-xs transition duration-300 shadow-soft flex items-center justify-center gap-2 active:scale-95"
            >
              <FaPaperPlane className="text-xs" />
              {isSubmitting ? "Sending..." : "Send Message"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function TextField({ label, ...inputProps }) {
  return (
    <div>
      <label className="block text-xs font-bold text-gray-700 mb-1.5">{label}</label>
      <input
        {...inputProps}
        className="w-full p-3.5 bg-gray-50/60 border border-gray-200 rounded-2xl text-xs text-gray-800 focus:outline-none focus:border-brand-500 focus:bg-white transition duration-200"
      />
    </div>
  );
}
