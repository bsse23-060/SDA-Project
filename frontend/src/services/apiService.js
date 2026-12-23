import axios from 'axios';
import { createServices } from './apiCore.mjs';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:4004';
const { authService, patientService, billingService } = createServices(axios, sessionStorage, API_BASE_URL);
export { authService, patientService, billingService };
