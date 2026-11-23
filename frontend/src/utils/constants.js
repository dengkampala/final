export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const TOKEN_KEY = 'campus360_token';
export const REFRESH_TOKEN_KEY = 'campus360_refresh_token';
export const USER_KEY = 'campus360_user';

export const ROLES = { ADMIN: 'admin', STUDENT: 'student' };

export const ACADEMIC_YEARS = ['Year 1', 'Year 2', 'Year 3', 'Year 4', 'Year 5', 'Postgraduate'];
export const SEMESTERS = ['First', 'Second', 'Summer'];
export const STUDENT_STATUSES = ['Active', 'Inactive', 'Graduated', 'Suspended', 'Withdrawn'];
export const ENROLLMENT_STATUSES = ['Pending', 'Approved', 'Rejected', 'Withdrawn', 'Completed'];
export const GRADES = ['A', 'B', 'C', 'D', 'E', 'F'];
export const GENDERS = ['Male', 'Female', 'Other', 'Prefer not to say'];
