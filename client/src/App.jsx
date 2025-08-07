import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [formData, setFormData] = useState({
    company: "",
    model: "",
    year: "",
    fuel_type: "",
    kms_driven: "",
  });

  const [options, setOptions] = useState({
    companies: [],
    models: [],
    years: [],
    fuel_types: [],
    allModels: [], // for internal filtering
  });

  const [price, setPrice] = useState(null);

  const apiUrl = import.meta.env.VITE_APP_URL || "http://localhost:5000";

  useEffect(() => {
    axios
      .get(`${apiUrl}/api/options`)
      .then((res) => {
        setOptions((prev) => ({
          ...prev,
          companies: res.data.companies,
          allModels: res.data.models,
          years: res.data.years,
          fuel_types: res.data.fuel_types,
        }));
      })
      .catch((err) => console.error(err));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "company" && { model: "" }), // reset model if company changes
    }));
  };

  const handleSubmit = async () => {
    try {
      const res = await axios.post(
        `${apiUrl}/api/predict`,
        formData
      );
      setPrice(res.data.predicted_price);
    } catch (err) {
      console.error("Prediction error", err);
    }
  };

  // Filter models based on selected company
  const filteredModels = options.allModels.filter((model) =>
    model.toLowerCase().includes(formData.company.toLowerCase())
  );

  return (
    <div className="container">
      <h1 className="title">🚗 Car Price Predictor</h1>

      <div className="form">
        <select name="company" value={formData.company} onChange={handleChange}>
          <option value="">Select Company</option>
          {options.companies.map((c, i) => (
            <option key={i} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          name="model"
          value={formData.model}
          onChange={handleChange}
          disabled={!formData.company}
        >
          <option value="">Select Car Model</option>
          {filteredModels.map((m, i) => (
            <option key={i} value={m}>
              {m}
            </option>
          ))}
        </select>

        <select name="year" value={formData.year} onChange={handleChange}>
          <option value="">Select Year</option>
          {options.years.map((y, i) => (
            <option key={i} value={y}>
              {y}
            </option>
          ))}
        </select>

        <select
          name="fuel_type"
          value={formData.fuel_type}
          onChange={handleChange}
        >
          <option value="">Select Fuel Type</option>
          {options.fuel_types.map((f, i) => (
            <option key={i} value={f}>
              {f}
            </option>
          ))}
        </select>

        <input
          type="number"
          name="kms_driven"
          placeholder="Kilometers Driven"
          value={formData.kms_driven}
          onChange={handleChange}
        />

        <button onClick={handleSubmit}>🔍 Predict Price</button>

        {price !== null && (
          <div className="result">
            💰 Predicted Price: ₹ <strong>{price.toFixed(5)}</strong>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
