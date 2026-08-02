import React from 'react';

const products = [
    {
      name: 'Nike Vapor Pro 3 Premium',
      type: "נעלי טניס למגרשים קשים לגברים",
      price: '₪599.90',
      image: 'https://storage.googleapis.com/aai-web-samples/nike-vapor-pro-3.png',
      colors: ['#ff4500', '#ffffff', '#000000'],
      tag: null,
    },
    {
      name: 'NikeCourt',
      type: "חולצת Dri-FIT Max90 לגברים",
      price: '₪169.90',
      image: 'https://storage.googleapis.com/aai-web-samples/nike-dri-fit-tshirt.png',
      colors: ['#ffffff', '#008000', '#000000'],
      tag: null,
    },
    {
      name: 'Nike Dri-FIT ADV Club',
      type: 'כובע טניס לא מובנה',
      price: '₪129.90',
      image: 'https://storage.googleapis.com/aai-web-samples/nike-dri-fit-cap.png',
      colors: ['#000000', '#ffffff', '#008000', '#a52a2a'],
      tag: 'חומרים ממוחזרים',
    },
     {
      name: 'NikeCourt Dri-FIT Victory',
      type: "מכנסי טניס 9 אינץ' לגברים",
      price: '₪179.90',
      image: 'https://storage.googleapis.com/aai-web-samples/nike-dri-fit-shorts.png',
      colors: ['#800000', '#000000', '#ffffff'],
      tag: null,
    },
    {
      name: 'Nike Multiplier',
      type: 'גרבי קרסול (2 זוגות)',
      price: '₪69.90',
      image: 'https://storage.googleapis.com/aai-web-samples/nike-multiplier-socks.png',
      colors: ['#000000', '#ffffff'],
      tag: 'חומרים ברי קיימא',
    },
    {
        name: 'Nike Premier 3',
        type: 'נעל כדורגל למגרשים קשים',
        price: '₪449.90',
        image: 'https://storage.googleapis.com/aai-web-samples/nike-premier-3-shoes.png',
        colors: ['#ffffff', '#000000', '#ffd700'],
        tag: null,
    }
  ];

const FilterDisclosure: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <details className="py-4 border-b border-gray-800" open>
        <summary className="flex justify-between items-center cursor-pointer text-lg font-medium hover:text-white transition-colors">
            {title}
            <svg className="w-5 h-5 transition-transform transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
        </summary>
        <div className="pt-4">
            {children}
        </div>
    </details>
);

const Store: React.FC = () => {
  return (
    <div className="bg-black text-gray-300">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-white">טניס גברים <span className="text-gray-500">(67)</span></h1>
          <div className="flex items-center gap-4">
            <button className="hidden sm:flex items-center gap-2 hover:text-white">הסתר פילטרים <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" /></svg></button>
            <button className="flex items-center gap-2 hover:text-white">מיין לפי <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg></button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <aside className="lg:col-span-1">
            <nav className="text-lg">
                <ul className="space-y-2 mb-8">
                    <li><a href="#" className="hover:text-white">נעליים</a></li>
                    <li><a href="#" className="hover:text-white">חולצות וגופיות</a></li>
                    <li><a href="#" className="hover:text-white">מכנסיים קצרים</a></li>
                    <li><a href="#" className="hover:text-white">קפוצ'ונים וסווטשירטים</a></li>
                    <li><a href="#" className="hover:text-white">גרביים</a></li>
                    <li><a href="#" className="hover:text-white">אביזרים וציוד</a></li>
                </ul>
                <FilterDisclosure title="מין (1)">
                    <div className="space-y-2"><label className="flex items-center"><input type="checkbox" className="h-4 w-4 rounded bg-gray-700 border-gray-600" defaultChecked /> <span className="mr-2">גברים</span></label></div>
                </FilterDisclosure>
                <FilterDisclosure title="מחיר">
                    <div className="space-y-2"><label className="flex items-center"><input type="checkbox" className="h-4 w-4 rounded bg-gray-700 border-gray-600" /> <span className="mr-2">עד ₪200</span></label></div>
                </FilterDisclosure>
                 <FilterDisclosure title="צבע">
                    <div className="space-y-2"><label className="flex items-center"><input type="checkbox" className="h-4 w-4 rounded bg-gray-700 border-gray-600" /> <span className="mr-2">שחור</span></label></div>
                </FilterDisclosure>
            </nav>
          </aside>

          {/* Product Grid */}
          <main className="lg:col-span-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-12">
              {products.map((product, index) => (
                <div key={index}>
                  <div className="bg-gray-900/50 rounded-lg overflow-hidden mb-4">
                    <img src={product.image} alt={product.name} className="w-full h-auto object-cover aspect-square" />
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    {product.colors.map(color => (
                        <span key={color} className="w-4 h-4 rounded-full border border-gray-600" style={{ backgroundColor: color }}></span>
                    ))}
                  </div>
                  {product.tag && <p className="text-[#9EFF00] font-semibold">{product.tag}</p>}
                  <h3 className="text-lg font-medium text-white">{product.name}</h3>
                  <p className="text-gray-400">{product.type}</p>
                  <p className="text-white mt-1 font-semibold">{product.price}</p>
                </div>
              ))}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default Store;