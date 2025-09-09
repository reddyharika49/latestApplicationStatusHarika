import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { Formik, Form } from "formik";
import ArrowBack from "@mui/icons-material/ArrowBack";
import StatusSelector from "../../../Widgets/StatusSelector/StatusSelector";
import ProgressHeader from "../../../Widgets/ProgressHeader/ProgressHeader";
import StepperTabs from "../../../Widgets/StepperTabs/StepperTabs";
import GeneralInfoSection from "../../GeneralInfoSection/GeneralInfoSection";
import ConcessionInfoSection from "../../Concession/ConcessionInfoSection";
import AddressInfoSection from "../../AddressInfoSection/AddressInfoSection";
import PaymentInfoSection from "../../PaymentInfoSection/PaymentInfoSection";
import ConfirmationHeader from "../../Conformation/ConformatinHeader";
import Damaged from "../../Damaged/Damaged";
import SuccessPage from "../../ConformationPage/SuccessPage";
import StatusHeader from "../../Conformation/StatusHeader/StatusHeader";
import apiService from "../../../Bakend/SaleFormapis";
import backButton from "../../../Asserts/ApplicationStatus/backArrow.png";
import * as Yup from "yup";
import styles from "./ApplicationStatusForm.module.css";

const combinedValidationSchema = Yup.object().shape({
  ...GeneralInfoSection.validationSchema.fields,
  ...ConcessionInfoSection.validationSchema.fields,
  ...AddressInfoSection.validationSchema.fields,
  ...PaymentInfoSection.validationSchema.fields,
});

const ApplicationStatusForm = ({ onBack, initialData = {} }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const locationInitialValues = (location && location.state && location.state.initialValues) ? location.state.initialValues : {};
  const { applicationNo, status } = useParams();
  const [activeStep, setActiveStep] = useState(0);
  const [activeConfirmationStep, setActiveConfirmationStep] = useState(0);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [showCouponModal, setShowCouponModal] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successStatusType, setSuccessStatusType] = useState("sale");
  const [couponDetails, setCouponDetails] = useState({ mobile: "", code: "" });
  const [saleData, setSaleData] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const steps = [
    "General Information",
    "Concession Information",
    "Address Information",
    "Payment Information",
  ];

  const defaultInitialValues = {
    siblingInformation: [{ fullName: "", relationType: "", class: "", schoolName: "", gender: "" }],
    status: "",
    additionalCourseFee: "",
    scoreAppNo: "",
    marks: "",
    camp: "",
    admissionReferredBy: "",
    category: "SSC",
    htNo: "",
    aadhaar: "",
    appType: "",
    appFee: "",
    surname: "",
    studentName: "",
    fatherName: "",
    occupation: "",
    phoneNumber: "",
    studentType: "",
    dob: "",
    gender: "",
    joinedCampus: "",
    city: "",
    joinInto: "",
    course: "",
    courseBatch: "",
    courseDates: "",
    fee: "",
    schoolState: "",
    schoolDistrict: "",
    schoolType: "",
    schoolName: "",
    totalFee: "",
    yearConcession1st: "",
    yearConcession2nd: "",
    yearConcession3rd: "",
    givenBy: "",
    givenById: "",
    description: "",
    authorizedBy: "",
    authorizedById: "",
    reason: "",
    concessionReasonId: "",
    concessionWritten: "",
    couponMobile: "",
    couponCode: "",
    doorNo: "",
    street: "",
    landmark: "",
    area: "",
    addressCity: "",
    district: "",
    mandal: "",
    pincode: "",
    payMode: "Cash",
    paymentDate: null,
    amount: "",
    receiptNumber: "",
    appFeeReceived: false,
    appFeePayMode: "Cash",
    appFeePayDate: null,
    appFeeAmount: "",
    appFeeReceiptNo: "",
    applicationNo: initialData.applicationNo || applicationNo || "257000006",
    zoneName: "",
    campusName: "",
    dgmName: "",
    quota: "",
    foodprefrence: "",
    mobileNumber: "",
    coupon: "",
    section: "", // Added section
    mainDdPayDate: null,
    mainDdAmount: "",
    mainDdReceiptNumber: "",
    mainDdOrganisationName: "",
    mainDdNumber: "",
    mainDdCityName: "",
    mainDdBankName: "",
    mainDdBranchName: "",
    mainDdIfscCode: "",
    mainDdDate: null,
    mainChequePayDate: null,
    mainChequeAmount: "",
    mainChequeReceiptNumber: "",
    mainChequeOrganisationName: "",
    mainChequeNumber: "",
    mainChequeCityName: "",
    mainChequeBankName: "",
    mainChequeBranchName: "",
    mainChequeIfscCode: "",
    mainChequeDate: null,
    feeDdPayDate: null,
    feeDdAmount: "",
    feeDdReceiptNumber: "",
    feeDdOrganisationName: "",
    feeDdNumber: "",
    feeDdCityName: "",
    feeDdBankName: "",
    feeDdBranchName: "",
    feeDdIfscCode: "",
    feeDdDate: null,
    feeChequePayDate: null,
    feeChequeAmount: "",
    feeChequeReceiptNumber: "",
    feeChequeOrganisationName: "",
    feeChequeNumber: "",
    feeChequeCityName: "",
    feeChequeBankName: "",
    feeChequeBranchName: "",
    feeChequeIfscCode: "",
    feeChequeDate: null,
    // Hidden/system fields
    proId: 4003,
    statusId: 2,
  };

  const initialValues = useMemo(
    () => ({
      ...defaultInitialValues,
      ...locationInitialValues,
      ...initialData,
      htNo:
        (locationInitialValues && locationInitialValues.applicationNo) ||
        initialData.applicationNo ||
        initialData.htNo ||
        "",
      joinedCampus:
        (locationInitialValues && (locationInitialValues.campus || locationInitialValues.campusName)) ||
        initialData.campus ||
        initialData.joinedCampus ||
        "",
      district:
        (locationInitialValues && (locationInitialValues.zone || locationInitialValues.zoneName)) ||
        initialData.zone ||
        initialData.district ||
        "",
    }),
    [initialData, locationInitialValues]
  );

  useEffect(() => {
    if (status) {
      const normalized = status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
      if (["Sale", "Confirmation", "Damaged"].includes(normalized)) setSelectedStatus(normalized);
    }
  }, [status]);

  const sectionValidationSchemas = useMemo(() => ({
    0: GeneralInfoSection.validationSchema,
    1: ConcessionInfoSection.validationSchema,
    2: AddressInfoSection.validationSchema,
    3: PaymentInfoSection.validationSchema,
  }), []);

  const currentValidationSchema = useMemo(
    () => (selectedStatus === "Sale" ? sectionValidationSchemas[activeStep] : undefined),
    [activeStep, selectedStatus, sectionValidationSchemas]
  );

  const handleNext = (values, setFieldValue, validateForm, setTouched) => {
    validateForm().then((errors) => {
      if (Object.keys(errors).length === 0) {
        if (activeStep === 1) {
          setFieldValue("couponMobile", couponDetails.mobile);
          setFieldValue("couponCode", couponDetails.code);
        }
        if (activeStep < steps.length - 1) setActiveStep((prev) => prev + 1);
      } else {
        const touchedFields = {};
        Object.keys(errors).forEach((field) => {
          touchedFields[field] = true;
          if (field.includes("siblingInformation")) {
            const match = field.match(/siblingInformation\[(\d+)\]\.(\w+)/);
            if (match) {
              const [, index, subField] = match;
              if (!touchedFields.siblingInformation) touchedFields.siblingInformation = [];
              if (!touchedFields.siblingInformation[index]) touchedFields.siblingInformation[index] = {};
              touchedFields.siblingInformation[index][subField] = true;
            }
          }
        });
        setTouched(touchedFields);
      }
    });
  };

  const handleBack = () => {
    if (activeStep > 0) setActiveStep((prev) => prev - 1);
    else navigate("/application");
  };

  const handleSubmit = async (values) => {
    try {
      if (isSubmitting) return;
      setIsSubmitting(true);
      console.log("All form values before submission:", values);

      const formData = {
        studAdmsNo: values.applicationNo,
        htNo: values.htNo,
        studentName: values.studentName,
        surname: values.surname,
        fatherName: values.fatherName,
        occupation: values.occupation,
        phoneNumber: values.phoneNumber,
        aadharCardNo: values.aadhaar,
        dob: values.dob,
        genderId: values.gender ? Number(values.gender) : null,
        campusId: values.joinedCampus ? Number(values.joinedCampus) : null,
        cityId: values.city ? Number(values.city) : null,
        joinIntoId: values.joinInto ? Number(values.joinInto) : null,
        courseId: values.course ? Number(values.course) : null,
        courseBatchId: values.courseBatch ? Number(values.courseBatch) : null,
        sectionId: values.section ? Number(values.section) : null,
        appSaleDate: values.courseDates,
        preSchoolStateId: values.schoolState ? Number(values.schoolState) : null,
        preSchoolDistrictId: values.schoolDistrict ? Number(values.schoolDistrict) : null,
        schoolTypeId: values.schoolType ? Number(values.schoolType) : null,
        schoolName: values.schoolName,
        additionalCourseFee: Number(values.additionalCourseFee) || 0,
        scoreAppNo: values.scoreAppNo,
        marks: values.marks,
        admissionReferredBy: values.admissionReferredBy,
        appTypeId: values.appType ? Number(values.appType) : null,
        studentTypeId: values.studentType ? Number(values.studentType) : null,
        quotaId: values.quota ? Number(values.quota) : null,
        proId: values.proId ? Number(values.proId) : 4003,
        statusId: values.statusId ? Number(values.statusId) : 2,
        classId: values.joinInto ? Number(values.joinInto) : null,
        createdBY: "2",
        dateOfJoin: values.courseDates,
        addressDetails: {
          doorNo: values.doorNo,
          street: values.street,
          landmark: values.landmark,
          area: values.area,
          pincode: values.pincode,
          cityId: (() => {
            const addressCityId = values.addressCity && /^\d+$/.test(String(values.addressCity)) ? Number(values.addressCity) : null;
            const generalCityId = values.city && /^\d+$/.test(String(values.city)) ? Number(values.city) : null;
            return addressCityId ?? generalCityId ?? null;
          })(),
          mandalId: values.mandal ? Number(values.mandal) : null,
          districtId: values.district ? Number(values.district) : null,
          stateId: values.stateId && /^\d+$/.test(String(values.stateId)) ? Number(values.stateId) : null,
          createdBy: "2",
        },
        concessionDetails: values.yearConcession1st || values.yearConcession2nd || values.yearConcession3rd ? {
          concTypeId: 1,
          concessionAmount: Number(values.yearConcession1st || 0) + Number(values.yearConcession2nd || 0) + Number(values.yearConcession3rd || 0),
          concessionIssuedBy: Number(values.givenById) || 0,
          concessionAuthorisedBy: Number(values.authorizedById) || 0,
          concessionReasonId: Number(values.concessionReasonId) || 0,
          createdBy: "2",
        } : null,
        paymentDetails: {
          paymentModeId: values.payMode === "Cash" ? 1 : values.payMode === "DD" ? 2 : values.payMode === "Cheque" ? 3 : 4,
          applicationFeeDate: values.paymentDate,
          applicationFeeAmount: Number(values.amount) || 0,
          prePrintedReceiptNo: values.receiptNumber,
          concessionAmount: Number(values.yearConcession1st || 0) + Number(values.yearConcession2nd || 0) + Number(values.yearConcession3rd || 0),
          studConcTypeId: (Number(values.yearConcession1st || 0) + Number(values.yearConcession2nd || 0) + Number(values.yearConcession3rd || 0)) > 0 ? 1 : 0,
          chequeDdNo: values.payMode === "DD" ? values.mainDdNumber : values.payMode === "Cheque" ? values.mainChequeNumber : null,
          ifscCode: values.payMode === "DD" ? values.mainDdIfscCode : values.payMode === "Cheque" ? values.mainChequeIfscCode : null,
          cityId: values.payMode === "DD" ? Number(values.mainDdCityName) || null : values.payMode === "Cheque" ? Number(values.mainChequeCityName) || null : null,
          orgBankId: values.payMode === "DD" ? Number(values.mainDdBankName) || null : values.payMode === "Cheque" ? Number(values.mainChequeBankName) || null : null,
          orgBankBranchId: values.payMode === "DD" ? Number(values.mainDdBranchName) || null : values.payMode === "Cheque" ? Number(values.mainChequeBranchName) || null : null,
          organizationId: values.payMode === "DD" ? Number(values.mainDdOrganisationName) || null : values.payMode === "Cheque" ? Number(values.mainChequeOrganisationName) || null : null,
          createdBy: "2",
        },
        siblings: values.siblingInformation.map((sibling) => ({
          fullName: sibling.fullName,
          relationTypeId: sibling.relationType ? Number(sibling.relationType) : null,
          classId: sibling.class ? Number(sibling.class) : null,
          schoolName: sibling.schoolName,
          genderId: sibling.gender ? Number(sibling.gender) : null,
          createdBy: "2",
        })),
      };

      console.log("Submitting form data:", formData);
      await apiService.submitAdmissionForm(formData);
      setSaleData(formData);
      setSuccessStatusType("sale");
      setShowSuccess(true);
    } catch (error) {
      console.error("Error submitting admission form:", error);
      alert("Failed to submit admission form: " + error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCouponSubmit = (setFieldValue) => {
    if (!/^\d{10}$/.test(String(couponDetails.mobile || ""))) {
      alert("Enter a valid 10 digit mobile number");
      return;
    }
    if (!couponDetails.code || String(couponDetails.code).trim() === "") {
      alert("Enter a valid coupon code");
      return;
    }
    setFieldValue("couponMobile", couponDetails.mobile);
    setFieldValue("couponCode", couponDetails.code);
    setShowCouponModal(false);
  };

  const handleStepChange = (step) => {
    if (step <= activeStep) setActiveStep(step);
  };

  const handleConfirmationSuccess = (confirmationValues) => {
    setSuccessStatusType("confirmation");
    setShowSuccess(true);
  };

  const getApplicationData = () => ({
    applicationNo: initialValues.applicationNo,
    studentName: initialValues.studentName,
    amount: initialValues.amount,
    campus: initialValues.joinedCampus,
  });

  return (
    <div className={styles.Application_Status_Form_main_app_status_container}>
      <div className={styles.Application_Status_Form_main_app_status_header}>
        <div className={styles.Application_Status_Form_main_app_status_header_back_btn}>
          <div className={styles.Application_Status_Form_main_back_btn} onClick={handleBack}>
            <img src={backButton} alt="back" />
          </div>
        </div>
        <div className={styles.Application_Status_Form_main_app_status_header_status_header}>
          {!showSuccess && (
            <StatusHeader
              applicationNo={initialValues.applicationNo || applicationNo || ""}
              campusName={
                (locationInitialValues && locationInitialValues.campusName) ||
                initialValues.campusName ||
                initialValues.joinedCampus ||
                initialValues.campus ||
                ""
              }
              zoneName={
                (locationInitialValues && locationInitialValues.zoneName) ||
                initialValues.zoneName ||
                initialValues.district ||
                initialValues.zone ||
                ""
              }
            />
          )}
        </div>
      </div>
      <div className={styles.Application_Status_Form_main_layout_wrapper}>
        <StatusSelector
          selectedStatus={selectedStatus}
          onStatusSelect={(newStatus) => {
            if (showSuccess) return;
            setSelectedStatus(newStatus);
            const pathSegment = newStatus.toLowerCase();
            const appNo = initialValues.applicationNo || applicationNo || "";
            if (appNo) navigate(`/application/${appNo}/${pathSegment}`);
          }}
          showOnlyTitle={showSuccess}
          currentStatus={showSuccess ? "Confirmation" : ""}
          applicationNo={initialValues.applicationNo || applicationNo || ""}
        />
        {!showSuccess && selectedStatus === "Sale" && <ProgressHeader step={activeStep} totalSteps={steps.length} />}
        {!showSuccess && selectedStatus === "Confirmation" && <ProgressHeader step={activeConfirmationStep} totalSteps={2} />}
      </div>
      {showSuccess ? (
        <SuccessPage
          applicationNo={initialValues.applicationNo}
          studentName={initialValues.studentName}
          amount={initialValues.amount}
          campus={initialValues.campusName || initialValues.joinedCampus || initialValues.campus || ""}
          zone={initialValues.zoneName || initialValues.district || initialValues.zone || ""}
          onBack={() => navigate("/application")}
          statusType={successStatusType}
        />
      ) : selectedStatus === "Confirmation" ? (
        <ConfirmationHeader
          onSuccess={handleConfirmationSuccess}
          applicationData={getApplicationData()}
          onStepChange={(step) => setActiveConfirmationStep(step)}
          saleData={saleData}
        />
      ) : selectedStatus === "Sale" ? (
        <Formik
          initialValues={initialValues}
          validationSchema={currentValidationSchema}
          onSubmit={handleSubmit}
          enableReinitialize={true}
        >
          {({ values, errors, touched, setFieldValue, handleChange, handleSubmit, validateForm, setTouched }) => (
            <Form className={styles.Application_Status_Form_main_application_form}>
              <div className={styles.Application_Status_Form_main_form_wrapper}>
                <StepperTabs steps={steps} activeStep={activeStep} onStepChange={handleStepChange} />
                {activeStep === 0 && (
                  <GeneralInfoSection
                    values={values}
                    errors={errors}
                    touched={touched}
                    handleChange={handleChange}
                    setFieldValue={setFieldValue}
                    setFieldTouched={setTouched}
                    validateForm={validateForm}
                    activeStep={activeStep}
                    setActiveStep={setActiveStep}
                    steps={steps}
                    handleNext={() => handleNext(values, setFieldValue, validateForm, setTouched)}
                    handleBack={handleBack}
                  />
                )}
                {activeStep === 1 && (
                  <ConcessionInfoSection
                    values={values}
                    errors={errors}
                    touched={touched}
                    handleChange={handleChange}
                    setFieldValue={setFieldValue}
                    setFieldTouched={setTouched}
                    validateForm={validateForm}
                    showCouponModal={showCouponModal}
                    setShowCouponModal={setShowCouponModal}
                    couponDetails={couponDetails}
                    setCouponDetails={setCouponDetails}
                    onCouponSubmit={() => handleCouponSubmit(setFieldValue)}
                    activeStep={activeStep}
                    setActiveStep={setActiveStep}
                    steps={steps}
                    handleNext={() => handleNext(values, setFieldValue, validateForm, setTouched)}
                    handleBack={handleBack}
                  />
                )}
                {activeStep === 2 && (
                  <AddressInfoSection
                    values={values}
                    errors={errors}
                    touched={touched}
                    handleChange={handleChange}
                    setFieldValue={setFieldValue}
                    setFieldTouched={setTouched}
                    validateForm={validateForm}
                    activeStep={activeStep}
                    setActiveStep={setActiveStep}
                    steps={steps}
                    handleNext={() => handleNext(values, setFieldValue, validateForm, setTouched)}
                    handleBack={handleBack}
                  />
                )}
                {activeStep === 3 && (
                  <PaymentInfoSection
                    values={values}
                    errors={errors}
                    touched={touched}
                    handleChange={handleChange}
                    setFieldValue={setFieldValue}
                    setFieldTouched={setTouched}
                    validateForm={validateForm}
                    activeStep={activeStep}
                    setActiveStep={setActiveStep}
                    steps={steps}
                    handleNext={() => handleNext(values, setFieldValue, validateForm, setTouched)}
                    handleBack={handleBack}
                    handleSubmit={handleSubmit}
                    finishDisabled={isSubmitting}
                    onContinue={() => {
                      setSaleData(values);
                      setSelectedStatus("Confirmation");
                      const pathSegment = "confirmation";
                      const appNo = initialValues.applicationNo || applicationNo || "";
                      if (appNo) navigate(`/application/${appNo}/${pathSegment}`);
                    }}
                  />
                )}
              </div>
            </Form>
          )}
        </Formik>
      ) : selectedStatus === "Damaged" ? (
        <Formik
          initialValues={initialValues}
          onSubmit={handleSubmit}
          enableReinitialize={true}
        >
          {({ values, errors, touched, setFieldValue, handleChange, validateForm, setTouched }) => (
            <Form><Damaged /></Form>
          )}
        </Formik>
      ) : null}
    </div>
  );
};

export default ApplicationStatusForm;
