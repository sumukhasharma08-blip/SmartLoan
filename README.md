# Smart Loan System

A modern, AI-powered loan eligibility assessment system that helps users check their loan eligibility, simulate different loan scenarios, and track their application history.

## Features

- **User Authentication**: Secure sign-up and login system
- **Loan Eligibility Checker**: Real-time loan eligibility assessment
- **What-If Simulator**: Interactive loan simulation with advanced options
- **Application History**: Track your loan applications and their statuses
- **Responsive Design**: Works on desktop and mobile devices
- **Modern UI**: Clean, intuitive interface with smooth animations

## Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS
- **State Management**: React Context API
- **Form Handling**: React Hook Form
- **UI Components**: Headless UI, Hero Icons
- **Build Tool**: Vite
- **Code Quality**: ESLint, Prettier

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd smart-loan-system
   ```

2. Install dependencies:
   ```bash
   npm install
   # or
   yarn
   ```

3. Start the development server:
   ```bash
   npm run dev
   # or
   yarn dev
   ```

4. Open [http://localhost:5173](http://localhost:5173) in your browser.

## Project Structure

```
src/
├── components/         # Reusable UI components
├── contexts/          # React context providers
├── types/             # TypeScript type definitions
├── utils/             # Utility functions
├── App.tsx            # Main application component
└── main.tsx           # Application entry point
```

## Features in Detail

### Loan Eligibility Checker
- Input personal and financial information
- Real-time validation and feedback
- Detailed eligibility criteria

### What-If Simulator
- Adjust loan amount and term
- View monthly payments and total interest
- Advanced options for detailed calculations
- Visual payment schedule

### Application History
- View past loan applications
- Track application status
- Compare different loan scenarios

## Contributing

1. Fork the repository
2. Create a new branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- [Tailwind CSS](https://tailwindcss.com/)
- [React Hook Form](https://react-hook-form.com/)
- [Hero Icons](https://heroicons.com/)
- [Headless UI](https://headlessui.com/)
