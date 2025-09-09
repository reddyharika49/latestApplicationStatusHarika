import React, { useState, useEffect } from "react";
import { Formik, Form, ErrorMessage, useFormikContext } from "formik";
import * as Yup from "yup";
import Inputbox from "../../../Widgets/Inputbox/Input_box";
import Dropdown from "../../../Widgets/Dropdown/Dropdown";
import Button from "../../../Widgets/Button/Button";
import { ReactComponent as TrendingUpIcon } from "../../../Asserts/ApplicationStatus/Trending up.svg";
import {
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Typography,
} from "@mui/material";
import styles from "./PaymentInformation.module.css";
import StudentInfoHeader from "../StudentInformation/StudentInfoHeader";
import {
 Religion }from "react";
import {
  getJoinYears,
  getStreams,
  getCourses,
  getProgramsByStream,
  getBatchesByCourse,
  getExamPrograms,
  getSections,
  getCourseFee,
} from "../../../Bakend/apis";

const CourseFeeWatcher = () => {
  const { values, setFieldValue } = useFormikContext();

  useEffect(() => {
    const fetchCourseFee = async () => {
      console.log("CourseFeeWatcher values:", {
        campusId: values.campusId,
        courseTrackId: values.courseTrackId, // Updated to courseTrackId
        batchId: values.batchId,
      });
      if (values?.campusId && values?.courseTrackId && values?.batchId) {
        try {
          const fee = await getCourseFee(values.campusId, values.courseTrackId, values.batchId);
          console.log("Fetched course fee:", fee);
          if (fee !== undefined && fee !== null) {
            setFieldValue("courseFee", fee);
          }
        } catch (err) {
          console.error("Failed to fetch course fee:", err);
        }
      }
    };

    fetchCourseFee();
  }, [values?.campusId, values?.courseTrackId, values?.batchId, setFieldValue]);

  return null;
};

const inputFields = [
  { label: "Course Batch Start Date", name: "startDate", type: "date", required: true },
  { label: "Course Batch End Date", name: "endDate", type: "date", required: true },
];

const headerItems = [
  { label: "Application No", value: "MPC" },
  { label: "PRO Name", value: "Direct Walkin" },
  { label: "PRO Mobile No", value: "Inter with NPL" },
  { label: "PRO Campus", value: "Residential" },
];

const validationSchema = Yup.object().shape({
  joinYear: Yup.string().required("This field is required"),
  courseName: Yup.string().required("This field is required"),
  stream: Yup.string().required("This field is required"),
  program: Yup.string().required("This field is required"),
  examProgram: Yup.string().required("This field is required"),
  batchName: Yup.string().required("This field is required"),
  section: Yup.string().required("This field is required"),
  startDate: Yup.date().required("This field is required"),
  endDate: Yup.date()
    .required("This field is required")
    .min(Yup.ref("startDate"), "End date must be after start date."),
});

const PaymentInformation = ({ onBack, onSubmit, saleData = null }) => {
  const [joinYearOptions, setJoinYearOptions] = useState([]);
  const [defaultJoinYear, setDefaultJoinYear] = useState("");
  const [yearIdMap, setYearIdMap] = useState({});

  const [courseOptions, setCourseOptions] = useState([]);
  const [courseIdMap, setCourseIdMap] = useState({});

  const [streamOptions, setStreamOptions] = useState([]);
  const [streamIdMap, setStreamIdMap] = useState({});

  const [programOptions, setProgramOptions] = useState([]);
  const [programIdMap, setProgramIdMap] = useState({});

  const [batchOptions, setBatchOptions] = useState([]);
  const [batchMap, setBatchMap] = useState({});

  const [examProgramOptions, setExamProgramOptions] = useState([]);
  const [examProgramIdMap, setExamProgramIdMap] = useState({});

  const [sectionOptions, setSectionOptions] = useState([]);
  const [sectionIdMap, setSectionIdMap] = useState({});

  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchJoinYears = async () => {
      try {
        const data = await getJoinYears();
        console.log("Join years data:", data);
        if (data?.options) {
          const options = data.options.map((o) => o.academicYear);
          const map = {};
          data.options.forEach((o) => {
            map[o.academicYear] = o.acdcYearId;
          });
          setJoinYearOptions(options);
          setYearIdMap(map);
          if (data.default?.academicYear) {
            setDefaultJoinYear(data.default.academicYear);
          }
        }
      } catch (err) {
        console.error("Failed to fetch join years:", err);
      }
    };
    fetchJoinYears();
  }, []);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const data = await getCourses();
        console.log("Courses data:", data);
        if (Array.isArray(data)) {
          const options = data.map((c) => c.course_track_name);
          const map = {};
          data.forEach((c) => {
            map[c.course_track_name] = c.courseTrackId;
          });
          setCourseOptions(options);
          setCourseIdMap(map);
        }
      } catch (err) {
        console.error("Failed to fetch courses:", err);
      }
    };
    fetchCourses();
  }, []);

  useEffect(() => {
    const fetchSections = async () => {
      try {
        const sections = await getSections();
        console.log("Sections data:", sections);
        if (Array.isArray(sections)) {
          const options = sections.map((s) => s.sectionName);
          const map = {};
          sections.forEach((s) => {
            map[s.sectionName] = s.section_id;
          });
          setSectionOptions(options);
          setSectionIdMap(map);
        }
      } catch (err) {
        console.error("Failed to fetch sections:", err);
      }
    };
    fetchSections();
  }, []);

  useEffect(() => {
    setTimeout(() => {
      const data = [
        {
          head: "Tuition",
          amount: 5000,
          receiptNo: "R123",
          mode: "Cash",
          status: "Paid",
          date: "2025-08-01",
        },
        {
          head: "Admission",
          amount: 2000,
          receiptNo: "R124",
          mode: "Card",
          status: "Pending",
          date: "2025-08-05",
        },
      ];
      setPayments(data);
      setLoading(false);
    }, 500);
  }, []);

  const handleSubmit = (values) => {
    console.log("Form submitted with values:", values);

    const confirmationDataObject = {
      paymentInformation: {
        joinYear: values.joinYear,
        joinYearId: yearIdMap[values.joinYear] || 0,
        courseName: values.courseName,
        courseTrackId: courseIdMap[values.courseName] || 0, // Updated to courseTrackId
        stream: values.stream,
        streamId: streamIdMap[values.stream] || 0,
        program: values.program,
        programId: programIdMap[values.program] || 0,
        examProgram: values.examProgram,
        examProgramId: examProgramIdMap[values.examProgram] || 0,
        batchName: values.batchName,
        batchId: batchMap[values.batchName]?.courseBatchId || 0,
        section: values.section,
        sectionId: sectionIdMap[values.section] || 0,
        startDate: values.startDate,
        endDate: values.endDate,
        courseFee: values.courseFee,
        paymentTableData: payments,
      },
      timestamp: new Date().toISOString(),
      flow: "Confirmation Flow Complete",
    };

    const completeFlowData = {
      saleData: saleData || {},
      confirmationData: confirmationDataObject,
      timestamp: new Date().toISOString(),
      flow: "Complete Sale to Confirmation Flow",
    };

    console.log("Submit Data:", completeFlowData);

    if (onSubmit) {
      onSubmit(completeFlowData);
    } else {
      alert("Confirmation Information Submitted!");
    }
  };

  const initialValues = {
    joinYear: defaultJoinYear,
    joinYearId: yearIdMap[defaultJoinYear] || "",
    courseName: "",
    courseTrackId: "", // Updated to courseTrackId
    stream: "",
    streamId: "",
    program: "",
    programId: "",
    examProgram: "",
    examProgramId: "",
    batchName: "",
    batchId: "",
    section: "",
    sectionId: "",
    startDate: "",
    endDate: "",
    campusId: "", // Note: Still missing in form
    courseFee: "",
  };

  return (
    <div className={styles.Payment_Information_payment_information}>
      <StudentInfoHeader items={headerItems} />
      <Formik
        enableReinitialize
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
      >
        {({ values, handleChange, setFieldValue, errors, touched }) => (
          <Form className={styles.Payment_Information_form}>
            {Object.keys(errors).length > 0 && console.log("Validation errors:", errors)}
            <CourseFeeWatcher />
            <div className={styles.Payment_Information_form_grid}>
              <div>
                <Dropdown
                  dropdownname="Join Year"
                  name="joinYear"
                  value={values.joinYear}
                  onChange={(e) => {
                    const selectedYear = e.target.value;
                    setFieldValue("joinYear", selectedYear);
                    setFieldValue("joinYearId", yearIdMap[selectedYear] || "");
                  }}
                  results={joinYearOptions}
                  required
                />
                <ErrorMessage name="joinYear" component="div" style={{ color: "red", fontSize: "12px" }} />
              </div>

              <div>
                <Dropdown
                  dropdownname="Course Name"
                  name="courseName"
                  value={values.courseName}
                  onChange={async (e) => {
                    const selectedCourse = e.target.value;
                    setFieldValue("courseName", selectedCourse);
                    const courseTrackId = courseIdMap[selectedCourse] || "";
                    setFieldValue("courseTrackId", courseTrackId);
                    setFieldValue("stream", ""); // Reset dependent fields
                    setFieldValue("streamId", "");
                    setFieldValue("program", "");
                    setFieldValue("programId", "");
                    setFieldValue("examProgram", "");
                    setFieldValue("examProgramId", "");
                    setFieldValue("batchName", "");
                    setFieldValue("batchId", "");
                    setStreamOptions([]);
                    setProgramOptions([]);
                    setExamProgramOptions([]);
                    setBatchOptions([]);

                    if (courseTrackId) {
                      try {
                        const data = await getStreams(courseTrackId);
                        console.log("Streams data:", data);
                        if (Array.isArray(data)) {
                          const options = data.map((s) => s.streamName);
                          const map = {};
                          data.forEach((s) => {
                            map[s.streamName] = s.streamId;
                          });
                          setStreamOptions(options);
                          setStreamIdMap(map);
                        }
                      } catch (err) {
                        console.error("Failed to fetch streams by course:", err);
                      }

                      try {
                        const batches = await getBatchesByCourse(courseTrackId);
                        console.log("Batches data:", batches);
                        if (Array.isArray(batches)) {
                          const options = batches.map((b) => b.courseBatchName);
                          const map = {};
                          batches.forEach((b) => {
                            map[b.courseBatchName] = b;
                          });
                          setBatchOptions(options);
                          setBatchMap(map);
                        }
                      } catch (err) {
                        console.error("Failed to fetch batches:", err);
                      }
                    }
                  }}
                  results={courseOptions}
                  searchable={true}
                  required
                />
                <ErrorMessage name="courseName" component="div" style={{ color: "red", fontSize: "12px" }} />
              </div>

              <div>
                <Dropdown
                  dropdownname="Stream"
                  name="stream"
                  value={values.stream}
                  onChange={async (e) => {
                    const selectedStream = e.target.value;
                    setFieldValue("stream", selectedStream);
                    setFieldValue("streamId", streamIdMap[selectedStream] || "");
                    setFieldValue("program", "");
                    setFieldValue("programId", "");
                    setFieldValue("examProgram", "");
                    setFieldValue("examProgramId", "");
                    setProgramOptions([]);
                    setExamProgramOptions([]);

                    const streamId = streamIdMap[selectedStream];
                    if (streamId) {
                      try {
                        const programs = await getProgramsByStream(streamId);
                        console.log("Programs data:", programs);
                        if (Array.isArray(programs)) {
                          const options = programs.map((p) => p.programName);
                          const map = {};
                          programs.forEach((p) => {
                            map[p.programName] = p.programId;
                          });
                          setProgramOptions(options);
                          setProgramIdMap(map);
                        }
                      } catch (err) {
                        console.error("Failed to fetch programs:", err);
                      }
                    }
                  }}
                  results={streamOptions}
                  required
                />
                <ErrorMessage name="stream" component="div" style={{ color: "red", fontSize: "12px" }} />
              </div>

              <div>
                <Dropdown
                  dropdownname="Program"
                  name="program"
                  value={values.program}
                  onChange={async (e) => {
                    const selectedProgram = e.target.value;
                    setFieldValue("program", selectedProgram);
                    setFieldValue("programId", programIdMap[selectedProgram] || "");
                    setFieldValue("examProgram", "");
                    setFieldValue("examProgramId", "");
                    setExamProgramOptions([]);

                    try {
                      const examPrograms = await getExamPrograms();
                      console.log("Exam programs data:", examPrograms);
                      if (Array.isArray(examPrograms)) {
                        const filtered = examPrograms.filter(
                          (ep) => ep.programName?.programId === programIdMap[selectedProgram]
                        );
                        const options = filtered.map((ep) => ep.examProgramName);
                        const map = {};
                        filtered.forEach((ep) => {
                          map[ep.examProgramName] = ep.exam_program_id;
                        });
                        setExamProgramOptions(options);
                        setExamProgramIdMap(map);
                      }
                    } catch (err) {
                      console.error("Failed to fetch exam programs:", err);
                    }
                  }}
                  results={programOptions}
                  required
                />
                <ErrorMessage name="program" component="div" style={{ color: "red", fontSize: "12px" }} />
              </div>

              <div>
                <Dropdown
                  dropdownname="Exam Program"
                  name="examProgram"
                  value={values.examProgram}
                  onChange={(e) => {
                    const selectedExamProgram = e.target.value;
                    setFieldValue("examProgram", selectedExamProgram);
                    setFieldValue("examProgramId", examProgramIdMap[selectedExamProgram] || "");
                  }}
                  results={examProgramOptions}
                  required
                />
                <ErrorMessage name="examProgram" component="div" style={{ color: "red", fontSize: "12px" }} />
              </div>

              <div>
                <Dropdown
                  dropdownname="Batch Name"
                  name="batchName"
                  value={values.batchName}
                  onChange={(e) => {
                    const selectedBatchName = e.target.value;
                    setFieldValue("batchName", selectedBatchName);
                    const batch = batchMap[selectedBatchName];
                    if (batch) {
                      setFieldValue("batchId", batch.courseBatchId || "");
                      setFieldValue("startDate", batch.start_date || "");
                      setFieldValue("endDate", batch.end_date || "");
                    }
                  }}
                  results={batchOptions}
                  searchable
                  required
                />
                <ErrorMessage name="batchName" component="div" style={{ color: "red", fontSize: "12px" }} />
              </div>

              <div>
                <Dropdown
                  dropdownname="Section"
                  name="section"
                  value={values.section}
                  onChange={(e) => {
                    const selectedSection = e.target.value;
                    setFieldValue("section", selectedSection);
                    setFieldValue("sectionId", sectionIdMap[selectedSection] || "");
                  }}
                  results={sectionOptions}
                  required
                />
                <ErrorMessage name="section" component="div" style={{ color: "red", fontSize: "12px" }} />
              </div>

              {inputFields.map((f) => (
                <div key={f.name}>
                  <Inputbox
                    label={f.label}
                    type={f.type || "text"}
                    name={f.name}
                    placeholder={f.placeholder}
                    value={values[f.name]}
                    onChange={handleChange}
                    required={f.required || false}
                  />
                  <ErrorMessage name={f.name} component="div" style={{ color: "red", fontSize: "12px" }} />
                </div>
              ))}
            </div>

            <div className={styles.Payment_Information_table_wrapper}>
              {loading ? (
                <Typography>Loading payments...</Typography>
              ) : payments.length === 0 ? (
                <Typography color="error">
                  No payments found. Please complete the fee transaction before confirming admission.
                </Typography>
              ) : (
                <Table className={styles.Payment_Information_table}>
                  <TableHead>
                    <TableRow>
                      {["HEADS", "FEE AMOUNT", "RECEIPT NO", "PAYMENT MODE", "PAYMENT STATUS", "PAYMENT DATE"].map(
                        (h) => (
                          <TableCell key={h}>{h}</TableCell>
                        )
                      )}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {payments.map((p, idx) => (
                      <TableRow key={idx}>
                        <TableCell>{p.head}</TableCell>
                        <TableCell>{p.amount}</TableCell>
                        <TableCell>{p.receiptNo}</TableCell>
                        <TableCell>{p.mode}</TableCell>
                        <TableCell>{p.status}</TableCell>
                        <TableCell>{p.date}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </div>

            <div className={styles.Payment_Information_submit_wrapper}>
              <Button
                type="submit"
                variant="primary"
                buttonname="Submit"
                righticon={<TrendingUpIcon />}
              />
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default PaymentInformation;