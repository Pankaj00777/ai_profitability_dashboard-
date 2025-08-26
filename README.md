# AI Profitability Dashboard

A modern React-based dashboard for analyzing SKU-level profitability with AI-powered insights, built with Bootstrap 5 and connected to a MySQL backend.

## Features

- **Real-time KPI Monitoring** - Track revenue, profit, COGS, fees, and profit margins
- **Interactive Charts** - Revenue trends, fee breakdown analysis, and profitability heatmaps
- **AI-Powered Insights** - Machine learning recommendations for business optimization
- **SKU Management** - Comprehensive product performance tracking and analysis
- **Responsive Design** - Modern Bootstrap 5 UI that works on all devices
- **Data Export** - Export reports in CSV and PDF formats
- **Backend Integration** - Express.js server with MySQL database connection

## Project Structure

```
ai-profitability-dashboard/
├── backend/                 # Backend server
│   ├── server.js           # Express.js server with API endpoints
│   └── package.json        # Backend dependencies
├── src/                    # React frontend
│   ├── components/         # React components
│   ├── services/           # API service layer
│   ├── utils/              # Utility functions
│   ├── App.js              # Main application component
│   └── App.css             # Global styles with Bootstrap
├── package.json            # Frontend dependencies
└── README.md               # This file
```

## Technologies Used

### Frontend
- **React 18** - Modern React with hooks
- **Bootstrap 5** - CSS framework for responsive design
- **Bootstrap Icons** - Icon library
- **Recharts** - Charting library for data visualization
- **React DatePicker** - Date selection component

### Backend
- **Express.js** - Node.js web framework
- **MySQL2** - MySQL database driver
- **CORS** - Cross-origin resource sharing

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- MySQL database access

### 1. Clone the Repository
```bash
git clone <repository-url>
cd ai-profitability-dashboard
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create a `.env` file in the backend folder:
```env
PORT=5000
DB_HOST=hackathon-db.ccheyog04mb7.us-east-1.rds.amazonaws.com
DB_USER=root
DB_PASSWORD=FjYmUvZSkNgft6Yt
DB_NAME=app_user_db_amdiq_ergode_brands
```

Start the backend server:
```bash
npm start
# or for development with auto-reload:
npm run dev
```

The backend will be available at `http://localhost:5000`

### 3. Frontend Setup
```bash
# From the root directory
npm install
```

Start the React development server:
```bash
npm start
```

The frontend will be available at `http://localhost:3000`

### 4. Database Connection
The application is configured to connect to the provided AWS RDS database:
- Host: `hackathon-db.ccheyog04mb7.us-east-1.rds.amazonaws.com`
- User: `root`
- Password: `FjYmUvZSkNgft6Yt`
- Database: `app_user_db_amdiq_ergode_brands`

## API Endpoints

### Backend API (`http://localhost:5000/api`)

- `GET /api/health` - Health check endpoint
- `GET /api/sku-data` - Get SKU data with filters
- `GET /api/kpi-data` - Get KPI metrics
- `GET /api/anomalies` - Get anomaly detection results

### Query Parameters

- `startDate` - Start date for data range (YYYY-MM-DD)
- `endDate` - End date for data range (YYYY-MM-DD)
- `sku` - SKU filter (optional)

## Dashboard Components

### KPI Cards
- **Total Revenue** - Overall revenue for the selected period
- **Total Fees** - All fees and charges
- **Total COGS** - Cost of goods sold
- **Net Profit** - Revenue minus fees and COGS
- **Profit Margin** - Net profit as percentage of revenue

### Charts
- **Revenue vs Profit Chart** - Line chart showing trends over time
- **Fee Breakdown Chart** - Pie chart showing fee distribution
- **Profitability Heatmap** - Matrix showing margin performance by SKU and date

### Data Table
- **SKU Performance Table** - Detailed view of each SKU with metrics
- **Sortable columns** - Revenue, fees, COGS, profit, margin
- **Sparkline trends** - Visual representation of daily performance

### AI Insights Panel
- **Anomaly Detection** - Identifies unusual patterns in data
- **Recommendations** - AI-powered business suggestions
- **Export Options** - Download data in CSV or PDF format

## Bootstrap 5 UI Features

The dashboard uses Bootstrap 5 for a modern, responsive design:

- **Responsive Grid System** - Adapts to different screen sizes
- **Card Components** - Clean, organized information display
- **Form Controls** - Modern input fields and selectors
- **Utility Classes** - Spacing, colors, and typography
- **Bootstrap Icons** - Consistent iconography throughout
- **Dark Theme Sidebar** - Professional navigation interface

## Development

### Running Both Frontend and Backend
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
npm start
```

### Environment Variables
Create a `.env` file in the root directory for frontend configuration:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

## Troubleshooting

### Common Issues

1. **Backend Connection Failed**
   - Check if the backend server is running on port 5000
   - Verify database credentials in backend/.env
   - Check firewall settings for database access

2. **Frontend Build Errors**
   - Clear node_modules and reinstall: `rm -rf node_modules && npm install`
   - Check Node.js version compatibility

3. **Database Connection Issues**
   - Verify database is accessible from your network
   - Check MySQL user permissions
   - Ensure database tables exist with correct schema

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions:
- Create an issue in the GitHub repository
- Check the troubleshooting section above
- Review the API documentation