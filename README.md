DigiMarket - Digital Product Marketplace

A modern digital marketplace platform built with React, Supabase, and Tailwind CSS where users can buy and sell digital products.

## Features

- 🔐 User authentication
- 🛍️ Product listing and management
- 🛒 Shopping cart functionality
- 💳 Secure checkout process
- 📊 Sales analytics for sellers
- 🔍 Product search and filtering
- 📱 Responsive design
- ⬇️ Secure file downloads
- 📈 Real-time sales tracking
- ✨ Modern UI with animations

## Technologies Used

- **Frontend:** React.js
- **Backend & Auth:** Supabase
- **Styling:** Tailwind CSS
- **Icons:** Lucide React
- **File Storage:** Supabase Storage
- **Database:** PostgreSQL (via Supabase)

## Prerequisites

- Node.js (version 14 or higher)
- npm or yarn
- Supabase account

## Getting Started

1. Clone the repository:
```bash
git clone https://github.com/yourusername/digital_marketplace-project.git
```

2. Install dependencies:
```bash
cd digital_marketplace-project
npm install
```

3. Create a `.env` file in the root directory:
```env
REACT_APP_SUPABASE_URL=your_supabase_url
REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key
```

4. Start the development server:
```bash
npm start
```

## Database Schema

### Products Table
- id (uuid)
- title (string)
- description (text)
- price (decimal)
- category (string)
- file_url (string)
- image_url (string)
- seller_id (uuid)
- seller_email (string)
- sales (integer)
- created_at (timestamp)

### Purchases Table
- id (uuid)
- user_id (uuid)
- product_id (uuid)
- price_paid (decimal)
- created_at (timestamp)

## Environment Variables

Create a `.env` file with the following variables:

```env
REACT_APP_SUPABASE_URL=your_supabase_url
REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Future Improvements

- [ ] Implement payment gateway integration
- [ ] Add product reviews and ratings
- [ ] Enable social sharing
- [ ] Add advanced analytics dashboard
- [ ] Implement email notifications
- [ ] Add product categories management
- [ ] Enable bulk uploads for sellers

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE.md](LICENSE.md) file for details

## Acknowledgments

- Supabase for the amazing backend service
- Tailwind CSS for the utility-first CSS framework
- Lucide React for the beautiful icons

# Getting Started with Create React App

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.\
You may also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

If you aren't satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you're on your own.

You don't have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn't feel obligated to use this feature. However we understand that this tool wouldn't be useful if you couldn't customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)
