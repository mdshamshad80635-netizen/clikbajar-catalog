import './globals.css';

export const metadata = {
  title: 'ClikBajar Catalog',
  description: 'Bag manufacturing product catalog — browse specs, inquire on WhatsApp.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
