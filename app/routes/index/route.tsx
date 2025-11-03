import type { Route } from "~/../.react-router/types/app/routes/index/+types/route";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Shop Admin" },
    { name: "description", content: "Pink Stardust Admin Panel" },
  ];
}

export default function Home() {
  return 
  (<>
    Orders this week, total sales, top products, number of suscriptions active, products to order, orders to fullfill
  </>);
}
