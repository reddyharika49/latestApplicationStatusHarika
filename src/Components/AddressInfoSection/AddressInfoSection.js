import React, { useState, useEffect } from "react";
import { useFormikContext } from "formik";
import Inputbox from "../../Widgets/Inputbox/Input_box";
import Dropdown from "../../Widgets/Dropdown/Dropdown";
import Button from "../../Widgets/Button/Button";
import { ReactComponent as TrendingUpIcon } from "../../Asserts/ApplicationStatus/Trending up.svg";
import apiService from "../../Bakend/SaleFormapis";
import * as Yup from "yup";
import styles from "./AddressInfoSection.module.css";

// Validation schema for AddressInfoSection
const validationSchema = Yup.object().shape({
  doorNo: Yup.string().required("Door No is required"),
  street: Yup.string().required("Street is required"),
  landmark: Yup.string().notRequired(),
  area: Yup.string().required("Area is required"),
  stateId: Yup.string().required("State is required"),
  addressCity: Yup.string().required("City is required"),
  district: Yup.string().required("District is required"),
  mandal: Yup.string().required("Mandal is required"),
  pincode: Yup.string()
    .required("Pincode is required")
    .matches(/^\d{6}$/, "Pincode must be exactly 6 digits"),
});

const AddressInfoSection = ({
  values,
  errors,
  touched,
  handleChange,
  setFieldValue,
  activeStep,
  setActiveStep,
  steps,
  handleNext,
  handleBack,
  validateForm,
}) => {
  const { setErrors, setTouched } = useFormikContext();
  const [dropdownOptions, setDropdownOptions] = useState({
    states: [],
    cities: [],
    districts: [],
    mandals: [],
  });

  useEffect(() => {
    const fetchDropdownOptions = async () => {
      try {
        const [states, cities, districts, mandals] = await Promise.all([
          apiService.getStates(),
          apiService.getCities(),
          apiService.getDistricts(),
          apiService.getMandals(),
        ]);

        setDropdownOptions({
          states: states.map((item) => ({ value: item.id.toString(), label: item.name })),
          cities: cities.map((item) => ({ value: item.id.toString(), label: item.name })),
          districts: districts.map((item) => ({ value: item.id.toString(), label: item.name })),
          mandals: mandals.map((item) => ({ value: item.id.toString(), label: item.name })),
        });
        console.log("Dropdown options loaded:", { states, cities, districts, mandals });

        // Normalize any pre-filled label values into ids
        const normalizeSelect = (key, options) => {
          const current = values[key];
          if (!current) return;
          const isNumericId = /^\d+$/.test(String(current));
          if (isNumericId && options.some((o) => o.value === String(current))) return;
          const byLabel = options.find((o) => o.label === current);
          if (byLabel) setFieldValue(key, byLabel.value);
        };

        normalizeSelect("stateId", states.map((i) => ({ value: String(i.id), label: i.name })));
        normalizeSelect("addressCity", cities.map((i) => ({ value: String(i.id), label: i.name })));
        normalizeSelect("district", districts.map((i) => ({ value: String(i.id), label: i.name })));
        normalizeSelect("mandal", mandals.map((i) => ({ value: String(i.id), label: i.name })));
      } catch (error) {
        console.error("Error fetching address dropdown options:", error);
      }
    };

    fetchDropdownOptions();
  }, []);

  const flatfields = [
    { label: "Door No", name: "doorNo", placeholder: "Enter Door No", required: true },
    { label: "Street", name: "street", placeholder: "Enter Street", required: true },
    { label: "Landmark", name: "landmark", placeholder: "Enter Landmark" },
    { label: "Area", name: "area", placeholder: "Enter Area", required: true },
    { label: "State", name: "stateId", type: "select", options: dropdownOptions.states, required: true },
    { label: "City", name: "addressCity", type: "select", options: dropdownOptions.cities, required: true },
    { label: "District", name: "district", type: "select", options: dropdownOptions.districts, required: true },
    { label: "Mandal", name: "mandal", type: "select", options: dropdownOptions.mandals, required: true },
    { label: "Pincode", name: "pincode", placeholder: "Enter Pincode", required: true },
    {label:"G-pin(latitude&longitude)", name:"gpin", placeholder:"search adress"}
  ];

  const groupedFields = [];
  for (let i = 0; i < flatfields.length; i += 3) {
    groupedFields.push(flatfields.slice(i, i + 3));
  }

  const handleSectionChange = (e) => {
    const { name, value } = e.target;
    let finalValue = value;
    if (name === "pincode") {
      finalValue = value.replace(/\D/g, "").slice(0, 6);
    }
    setFieldValue(name, finalValue);
    console.log(`Field ${name} changed to:`, finalValue);
  };

  const handleProceed = async () => {
    const errors = await validateForm();
    console.log("AddressInfoSection - Validation errors:", errors);
    console.log("AddressInfoSection - Current form values:", values);
    if (Object.keys(errors).length === 0) {
      console.log("Validation passed, moving to next step");
      handleNext();
    } else {
      console.log("Validation failed, marking fields as touched");
      setErrors(errors);
      setTouched(errors);
      alert(
        "Please correct the following errors:\n" +
          Object.entries(errors)
            .map(([field, error]) => `${field}: ${error}`)
            .join("\n")
      );
    }
  };

  return (
    <div className={styles.Address_Info_Section_address_form_section}>
      <div className={styles.Address_Info_Section_address_section_box}>
        <div className={styles.Address_Info_Section_address_form_grid}>
          {groupedFields.map((row, rowIndex) => (
            <div key={rowIndex} className={styles.Address_Info_Section_address_form_row}>
              {row.map((field, index) => (
                <div key={index} className={styles.Address_Info_Section_address_form_field}>
                  {field.type === "select" ? (
                    <Dropdown
                      dropdownname={field.label}
                      name={field.name}
                      results={field.options.map((opt) => opt.label)}
                      value={
                        field.options.find((opt) => opt.value === values[field.name])?.label || ""
                      }
                      onChange={(e) => {
                        const selected = field.options.find((opt) => opt.label === e.target.value);
                        setFieldValue(field.name, selected ? selected.value : "");
                      }}
                      error={touched[field.name] && errors[field.name]}
                      required={field.required}
                    />
                  ) : (
                    <Inputbox
                      label={field.label}
                      id={field.name}
                      name={field.name}
                      placeholder={field.placeholder}
                      value={values[field.name] || ""}
                      onChange={handleSectionChange}
                      type={field.type || "text"}
                      error={touched[field.name] && errors[field.name]}
                      required={field.required}
                    />
                  )}
                  {touched[field.name] && errors[field.name] && (
                    <div className={styles.Address_Info_Section_address_error}>{errors[field.name]}</div>
                  )}
                </div>
              ))}
              {row.length < 3 &&
                Array.from({ length: 3 - row.length }).map((_, padIndex) => (
                  <div key={`pad-${rowIndex}-${padIndex}`} className={styles.Address_Info_Section_address_empty_field}></div>
                ))}
            </div>
          ))}
        </div>
        <div className={styles.Address_Info_Section_address_form_actions} style={{ display: "flex", justifyContent: "center" }}>
          <Button
            type="button"
            variant="primary"
            onClick={handleProceed}
            buttonname="Proceed to Add Payment Info"
            righticon={<TrendingUpIcon />}
          />
        </div>
      </div>
    </div>
  );
};

AddressInfoSection.validationSchema = validationSchema;

export default AddressInfoSection;