import React, { useState, useEffect } from "react";
import * as Yup from "yup";
import InputBox from "../../Widgets/Inputbox/Input_box";
import Dropdown from "../../Widgets/Dropdown/Dropdown";
import { Button as MUIButton } from "@mui/material";
import Button from "../../Widgets/Button/Button";
import Asterisk from "../../Asserts/ApplicationStatus/Asterisk";
import { ReactComponent as TrendingUpIcon } from "../../Asserts/ApplicationStatus/Trending up.svg";
import apiService from "../../Bakend/SaleFormapis";
import styles from "./ConcessionInfoSection.module.css";

// Validation schema for ConcessionInfoSection
const concessionValidationSchema = Yup.object().shape({
  mobileNumber: Yup.string()
    .required("Mobile Number is required")
    .matches(/^\d{10}$/, "Mobile Number must be exactly 10 digits"),
  yearConcession1st: Yup.string()
    .matches(/^\d*$/, "Amount must be numeric")
    .notRequired(),
  yearConcession2nd: Yup.string()
    .matches(/^\d*$/, "Amount must be numeric")
    .notRequired(),
  yearConcession3rd: Yup.string()
    .matches(/^\d*$/, "Amount must be numeric")
    .notRequired(),
  givenBy: Yup.string().when(["yearConcession1st", "yearConcession2nd", "yearConcession3rd"], {
    is: (c1, c2, c3) => [c1, c2, c3].some((v) => !!v && Number(v) > 0),
    then: (schema) => schema.required("Given By is required when concession is applied"),
    otherwise: (schema) => schema.notRequired(),
  }),
  givenById: Yup.string().when(["yearConcession1st", "yearConcession2nd", "yearConcession3rd"], {
    is: (c1, c2, c3) => [c1, c2, c3].some((v) => !!v && Number(v) > 0),
    then: (schema) => schema.required("Given By ID is required when concession is applied"),
    otherwise: (schema) => schema.notRequired(),
  }),
  authorizedBy: Yup.string().when(["yearConcession1st", "yearConcession2nd", "yearConcession3rd"], {
    is: (c1, c2, c3) => [c1, c2, c3].some((v) => !!v && Number(v) > 0),
    then: (schema) => schema.required("Authorized By is required when concession is applied"),
    otherwise: (schema) => schema.notRequired(),
  }),
  authorizedById: Yup.string().when(["yearConcession1st", "yearConcession2nd", "yearConcession3rd"], {
    is: (c1, c2, c3) => [c1, c2, c3].some((v) => !!v && Number(v) > 0),
    then: (schema) => schema.required("Authorized By ID is required when concession is applied"),
    otherwise: (schema) => schema.notRequired(),
  }),
  reason: Yup.string().when(["yearConcession1st", "yearConcession2nd", "yearConcession3rd"], {
    is: (c1, c2, c3) => [c1, c2, c3].some((v) => !!v && Number(v) > 0),
    then: (schema) => schema.required("Reason is required when concession is applied"),
    otherwise: (schema) => schema.notRequired(),
  }),
  concessionWritten: Yup.string()
    .oneOf(["yes", "no"], "Please select Yes or No")
    .when(["yearConcession1st", "yearConcession2nd", "yearConcession3rd"], {
      is: (c1, c2, c3) => [c1, c2, c3].some((v) => !!v && Number(v) > 0),
      then: (schema) => schema.required("Please select Yes or No"),
      otherwise: (schema) => schema.notRequired(),
    }),
});

const ConcessionInfoSection = ({
  handleNext,
  setCouponDetails,
  onCouponSubmit,
  handleChange,
  setFieldValue,
  setFieldTouched,
  values,
  errors,
  touched,
  validateForm,
}) => {
  const [reasonOptions, setReasonOptions] = useState([]);
  const [employeeOptions, setEmployeeOptions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [reasons, employees] = await Promise.all([
          apiService.fetchConcessionReasons().catch(() => []),
          apiService.fetchEmployees().catch(() => []),
        ]);
        setReasonOptions(reasons.map((reason) => ({ value: reason.id, label: reason.name })) || []);
        setEmployeeOptions(employees.map((emp) => ({ value: emp.id, label: emp.name })) || []);
        setIsLoading(false);
      } catch (error) {
        console.error("Error fetching data:", error);
        setError("Failed to load concession reasons or employees. Please try again.");
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const flatfields = [
    { label: "Mobile Number", name: "mobileNumber", placeholder: "Enter Mobile Number", required: true },
    { label: "1st Year Concession", name: "yearConcession1st", placeholder: "Enter 1st Year Concession" },
    { label: "2nd Year Concession", name: "yearConcession2nd", placeholder: "Enter 2nd Year Concession" },
    { label: "3rd Year Concession", name: "yearConcession3rd", placeholder: "Enter 3rd Year Concession" },
    { label: "Given By", name: "givenBy", type: "select", options: employeeOptions, required: true },
    { label: "Description", name: "description", placeholder: "Enter Description" },
    { label: "Authorized By", name: "authorizedBy", type: "select", options: employeeOptions, required: true },
    {
      label: "Concession Written on Application",
      name: "concessionWritten",
      type: "radio",
      options: ["Yes", "No"],
      required: true,
    },
    { label: "Reason", name: "reason", type: "select", options: reasonOptions, required: true },
  ];

  const mobileNumberField = flatfields.find((field) => field.name === "mobileNumber");
  const otherFields = flatfields.filter(
    (field) => field.name !== "mobileNumber" && field.name !== "concessionWritten" && field.name !== "reason"
  );

  const handleSectionChange = (e) => {
    const { name, value } = e.target;
    let finalValue = value;
    if (["yearConcession1st", "yearConcession2nd", "yearConcession3rd"].includes(name)) {
      finalValue = value.replace(/\D/g, '');
    } else if (["description"].includes(name)) {
      finalValue = value.replace(/[^a-zA-Z\s\.\-]/g, '');
    } else if (name === "mobileNumber") {
      finalValue = value.replace(/\D/g, '').slice(0, 10);
    }
    setFieldValue(name, finalValue);
    setFieldTouched(name, true);
  };

  const handleEmployeeChange = (name) => (e) => {
    const selectedLabel = e.target.value;
    const selectedEmployee = employeeOptions.find((opt) => opt.label === selectedLabel);
    setFieldValue(name, selectedLabel || '');
    setFieldValue(`${name}Id`, selectedEmployee ? String(selectedEmployee.value) : '');
    setFieldTouched(name, true);
    setFieldTouched(`${name}Id`, true);
  };

  const handleReasonChange = (e) => {
    const selectedLabel = e.target.value;
    const selectedReason = reasonOptions.find((opt) => opt.label === selectedLabel);
    setFieldValue("reason", selectedLabel || '');
    setFieldValue("concessionReasonId", selectedReason ? String(selectedReason.value) : '');
    setFieldTouched("reason", true);
    setFieldTouched("concessionReasonId", true);
  };

  const handleApplyCoupon = () => {
    if (!/^\d{10}$/.test(String(values.mobileNumber || ""))) {
      alert("Enter a valid 10 digit mobile number");
      return;
    }
    if (!values.coupon || String(values.coupon).trim() === "") {
      alert("Enter a valid coupon code");
      return;
    }
    setCouponDetails({ mobile: values.mobileNumber, code: values.coupon });
    onCouponSubmit();
  };

  const handleSubmit = async () => {
    const errors = await validateForm();
    const touchedFields = Object.keys(errors).reduce((acc, field) => {
      acc[field] = true;
      return acc;
    }, {});
    setFieldTouched(touchedFields);
    if (Object.keys(errors).length === 0) {
      handleNext();
    } else {
      alert("Please correct the errors before proceeding:\n" +
        Object.entries(errors).map(([field, error]) => `${field}: ${error}`).join("\n"));
    }
  };

  if (isLoading) {
    return <div>Loading concession reasons and employees...</div>;
  }

  if (error) {
    return <div className={styles.Concession_Info_Section_error}>{error}</div>;
  }

  return (
    <div className={styles.Concession_Info_Section_concessionsContainer}>
      <div className={styles.Concession_Info_Section_applyCoupon}>
        <div>
          <div className={styles.Concession_Info_Section_applyCouponLabel}>
            <span className={styles.Concession_Info_Section_applyCouponLabelName}>Apply Coupon</span>
            <div className={styles.Concession_Info_Section_line}></div>
          </div>
          <div className={styles.Concession_Info_Section_couponSection}>
            <InputBox
              name="coupon"
              placeholder="Enter Coupon"
              className={styles.Concession_Info_Section_couponInput}
              onChange={handleSectionChange}
              value={values.coupon || ""}
            />
            <MUIButton
              variant="contained"
              className={styles.Concession_Info_Section_applyBtn}
              onClick={handleApplyCoupon}
            >
              Apply Coupon
            </MUIButton>
          </div>
        </div>
      </div>
      <div className={styles.Concession_Info_Section_concessionsFields}>
        {mobileNumberField && (
          <div className={styles.Concession_Info_Section_mobileNumberRow}>
            <div className={styles.Concession_Info_Section_concessionInput}>
              <InputBox
                label={mobileNumberField.label}
                name={mobileNumberField.name}
                placeholder={mobileNumberField.placeholder}
                value={values[mobileNumberField.name] || ""}
                required={mobileNumberField.required}
                onChange={handleSectionChange}
              />
              {touched[mobileNumberField.name] && errors[mobileNumberField.name] && (
                <div className={styles.Concession_Info_Section_concessionError}>
                  {errors[mobileNumberField.name]}
                </div>
              )}
            </div>
          </div>
        )}
        {otherFields.map((field, index) => (
          <div className={styles.Concession_Info_Section_concessionInput} key={index}>
            {field.type === "select" ? (
              <Dropdown
                dropdownname={field.label}
                name={field.name}
                results={field.options?.map((opt) => opt.label) || []}
                value={values[field.name] || ""}
                onChange={handleEmployeeChange(field.name)}
                required={field.required}
              />
            ) : (
              <InputBox
                label={field.label}
                name={field.name}
                placeholder={field.placeholder}
                value={values[field.name] || ""}
                required={field.required}
                onChange={handleSectionChange}
              />
            )}
            {touched[field.name] && errors[field.name] && (
              <div className={styles.Concession_Info_Section_concessionError}>{errors[field.name]}</div>
            )}
          </div>
        ))}
        <div className={styles.Concession_Info_Section_yesnoSection}>
          <label>
            Concession Written on Application
            <Asterisk style={{ marginLeft: "4px" }} />
          </label>
          <div className={styles.Concession_Info_Section_yesnoButtons}>
            <MUIButton
              variant={values.concessionWritten === "yes" ? "contained" : "outlined"}
              className={styles.Concession_Info_Section_yes}
              onClick={() => setFieldValue("concessionWritten", "yes")}
            >
              Yes
            </MUIButton>
            <MUIButton
              variant={values.concessionWritten === "no" ? "contained" : "outlined"}
              className={styles.Concession_Info_Section_no}
              onClick={() => setFieldValue("concessionWritten", "no")}
            >
              No
            </MUIButton>
          </div>
          {touched.concessionWritten && errors.concessionWritten && (
            <div className={styles.Concession_Info_Section_concessionError}>{errors.concessionWritten}</div>
          )}
        </div>
        <div className={styles.Concession_Info_Section_dropdownSection}>
          <Dropdown
            dropdownname="Reason"
            name="reason"
            results={reasonOptions?.map((opt) => opt.label) || []}
            value={values.reason || ""}
            onChange={handleReasonChange}
            required={true}
          />
          {touched.reason && errors.reason && (
            <div className={styles.Concession_Info_Section_concessionError}>{errors.reason}</div>
          )}
        </div>
      </div>
      <div className={styles.Concession_Info_Section_proceedBtn}>
        <Button
          type="button"
          variant="primary"
          onClick={handleSubmit}
          buttonname="Proceed to Add Address"
          righticon={<TrendingUpIcon />}
        />
      </div>
    </div>
  );
};

ConcessionInfoSection.validationSchema = concessionValidationSchema;

export default ConcessionInfoSection;