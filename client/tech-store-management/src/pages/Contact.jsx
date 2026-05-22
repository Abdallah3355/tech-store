import React, { useState } from "react";
import Footer from "../components/Footer";
import { toast } from "react-toastify";

function Contact() {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    subject: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [openIndex, setOpenIndex] = useState(null);

  const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.com$/i;

  const faqs = [
    {
      question: "How do I place an order?",
      answer:
        "To place an order, browse products, add items to your cart, then proceed to checkout and confirm your order.",
    },
    {
      question: "How can I track my order?",
      answer:
        "You can track your order from the Tracking page after logging into your account.",
    },
    {
      question: "What payment methods are available?",
      answer:
        "We support Cash on Delivery and available payment methods on checkout.",
    },
    {
      question: "Can I cancel my order?",
      answer:
        "Yes, you can cancel your order before it is shipped.",
    },
    {
      question: "How can I contact support?",
      answer:
        "You can contact us using the form below or via email and phone.",
    },
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: name === "email" ? value.trimStart() : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const fullName = formData.fullName.trim();
    const email = formData.email.trim().toLowerCase();
    const subject = formData.subject.trim();
    const message = formData.message.trim();

    if (!fullName || !email || !subject || !message) {
      toast.error("Please fill all fields.");
      return;
    }

    if (fullName.length < 3) {
      toast.error("Full name must be at least 3 characters.");
      return;
    }

    if (!emailPattern.test(email)) {
      toast.error("Enter valid email like example@gmail.com");
      return;
    }

    if (subject.length < 3) {
      toast.error("Subject too short.");
      return;
    }

    if (message.length < 10) {
      toast.error("Message must be at least 10 characters.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch("http://localhost:5000/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName,
          email,
          subject,
          message,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.message || "Failed");
        return;
      }

      toast.success("Message sent successfully!");

      setFormData({
        fullName: "",
        email: "",
        subject: "",
        message: "",
      });
    } catch (error) {
      toast.error("Server error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="container py-5 dark-page">
        <div className="text-center mb-5">
          <h2 className="fw-bold">Contact Us</h2>
          <p className="dark-muted">We’d love to hear from you</p>
        </div>

        <div className="row g-4">
          {/* LEFT SIDE */}
          <div className="col-lg-5">
            <div className="card dark-card p-4 h-100">
              <h4 className="fw-bold mb-4">Store Info</h4>

              <div className="mb-4">
                <p><strong>Email:</strong> techstoreproject2@gmail.com</p>
                <p><strong>Phone:</strong> +961 70 000 000</p>
              </div>

              {/* PROFESSIONAL LOCATION TEXT */}
              <div className="mb-4">
                <p className="dark-muted mb-1">📍 Our Store Location</p>
                <h6 className="fw-bold mb-1">Zahle, Lebanon</h6>
                <p className="dark-muted small mb-0">
                  We are located in the heart of Zahle. Feel free to visit us
                  for support, product inquiries, or direct purchases.
                </p>
              </div>

              <div className="mb-4">
                <p><strong>Hours:</strong> 9AM - 6PM</p>
              </div>

              {/* MAP WITH MARKER */}
              <div className="mt-4">
                <h6 className="fw-semibold mb-2">Our Location</h6>

                <div
                  className="rounded-4 overflow-hidden border"
                  style={{ borderColor: "#374151" }}
                >
                  <iframe
                    title="Zahle Location"
                    src="https://www.google.com/maps?q=33.84675,35.90203&z=15&output=embed"
                    width="100%"
                    height="250"
                    style={{ border: 0 }}
                    loading="lazy"
                  ></iframe>
                </div>

                {/* OPEN MAP BUTTON */}
                <a
                  href="https://www.google.com/maps?q=33.84675,35.90203"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn dark-btn-outline w-100 mt-2"
                >
                  Open in Google Maps
                </a>
              </div>
            </div>
          </div>

          {/* RIGHT SIDE FORM */}
          <div className="col-lg-7">
            <div className="card dark-card p-4">
              <h4 className="fw-bold mb-4">Send Message</h4>

              <form onSubmit={handleSubmit}>
                <input
                  className="form-control dark-input mb-3"
                  name="fullName"
                  placeholder="Full Name"
                  value={formData.fullName}
                  onChange={handleChange}
                />

                <input
                  className="form-control dark-input mb-3"
                  name="email"
                  placeholder="Email"
                  value={formData.email}
                  onChange={handleChange}
                />

                <input
                  className="form-control dark-input mb-3"
                  name="subject"
                  placeholder="Subject"
                  value={formData.subject}
                  onChange={handleChange}
                />

                <textarea
                  className="form-control dark-textarea mb-3"
                  rows="5"
                  name="message"
                  placeholder="Message"
                  value={formData.message}
                  onChange={handleChange}
                />

                <button
                  className="btn dark-btn-primary w-100"
                  disabled={loading}
                >
                  {loading ? "Sending..." : "Send Message"}
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* FAQ SECTION */}
        <div className="mt-5">
          <div className="card dark-card p-4">
            <h4 className="fw-bold text-center mb-4">FAQ</h4>

            {faqs.map((faq, i) => (
              <div key={i} className="mb-3">
                <button
                  type="button"
                  className="btn dark-btn-outline w-100 d-flex justify-content-between"
                  onClick={() =>
                    setOpenIndex(openIndex === i ? null : i)
                  }
                >
                  {faq.question}
                  <span>{openIndex === i ? "−" : "+"}</span>
                </button>

                {openIndex === i && (
                  <div className="mt-2 p-3 dark-card-2">
                    {faq.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
}

export default Contact;