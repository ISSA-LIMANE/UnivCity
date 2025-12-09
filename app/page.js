import Image from "next/image";

// importation des composants
import Header from "../components/header";
import Hero from "@/components/hero";
import BlockStats from "@/components/blockstate";
import Footer from "@/components/footer";

export default function Home() {
  return (
    <div className="w-full">
      <Header/>
      <Hero/>
      <BlockStats/>
      <Footer/>
    </div>
  );
}
