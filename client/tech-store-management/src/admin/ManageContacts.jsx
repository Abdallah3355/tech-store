import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";

function ManageContacts() {
  const [messages, setMessages] = useState([]);

  const fetchMessages = async () => {
    const res = await fetch("http://localhost:5000/api/contact");
    const data = await res.json();
    setMessages(data.messages || []);
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const handleDelete = async (id) => {
    await fetch(`http://localhost:5000/api/contact/${id}`, {
      method: "DELETE",
    });

    toast.success("Deleted");
    fetchMessages();
  };

  return (
    <div className="container py-5 dark-page">
      <h2 className="mb-4">Contact Messages</h2>

      <table className="table dark-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Message</th>
            <th></th>
          </tr>
        </thead>

        <tbody>
          {messages.map((m) => (
            <tr key={m.id}>
              <td>{m.full_name}</td>
              <td>{m.email}</td>
              <td>{m.message}</td>
              <td>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => handleDelete(m.id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default ManageContacts;