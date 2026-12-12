import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowRight } from 'lucide-react';
import { COLLECTIONS } from '../services/catalogData';

export default function Collections() {
  return (
    <>
      <Helmet>
        <title>Collections | Kalakruti</title>
      </Helmet>

      <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-12 md:py-16">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <p className="font-ui text-[11px] uppercase tracking-[0.22em] text-[#C5A46D] mb-2">
            THE HOUSE OF KALAKRUTI
          </p>
          <h1 className="font-luxury text-4xl md:text-6xl text-[#241A17] mb-3">
            Our Collections
          </h1>
          <p className="text-sm text-[#241A17]/75">
            Explore kurtis, half sarees, and Indo-Western silhouettes crafted for everyday elegance and festive moments.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {COLLECTIONS.map((col) => (
            <Link
              key={col.slug}
              to={`/collections/${col.slug}`}
              className="group block border border-[#EDE3D5] bg-[#FFFBF4]"
            >
              <div className="aspect-[4/5] overflow-hidden bg-[#EDE3D5]">
                <img
                  src={col.image}
                  alt={col.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
              </div>
              <div className="p-6 space-y-2">
                <h2 className="font-luxury text-3xl text-[#241A17] group-hover:text-[#641C34]">
                  {col.name}
                </h2>
                <p className="text-xs text-[#241A17]/70 line-clamp-2">
                  {col.description}
                </p>
                <span className="pt-2 inline-flex items-center gap-1.5 font-ui text-[11px] uppercase tracking-[0.16em] text-[#641C34]">
                  Explore Collection <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
