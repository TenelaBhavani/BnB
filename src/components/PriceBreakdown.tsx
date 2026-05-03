import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface PriceBreakdownProps {
  basePrice: number;
  taxAmount: number;
  totalPrice: number;
  nights: number;
  pricePerNight: number;
  roomCount: number;
  taxPercentage: number;
  currency?: string;
}

export function PriceBreakdown({
  basePrice,
  taxAmount,
  totalPrice,
  nights,
  pricePerNight,
  roomCount,
  taxPercentage,
  currency = 'USD',
}: PriceBreakdownProps) {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(price);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Price Breakdown</CardTitle>
        <CardDescription>{nights} night(s) • {roomCount} room(s)</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Base Price Calculation */}
        <div className="space-y-2 pb-4 border-b">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">
              {formatPrice(pricePerNight)} × {nights} night(s) × {roomCount} room(s)
            </span>
            <span className="font-medium">{formatPrice(basePrice)}</span>
          </div>
        </div>

        {/* Tax */}
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Tax ({taxPercentage}%)</span>
          <span className="font-medium">{formatPrice(taxAmount)}</span>
        </div>

        {/* Total */}
        <div className="flex justify-between pt-4 border-t-2">
          <span className="font-bold text-lg">Total Price</span>
          <span className="font-bold text-lg text-green-600">{formatPrice(totalPrice)}</span>
        </div>
      </CardContent>
    </Card>
  );
}
