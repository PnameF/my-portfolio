'use client'
import { useState, useEffect } from 'react'


import HeroSection from "../components/Home/Herosection";
import ShowreelSection from './../components/Home/ShowreelSection';
import Linejob from "../components/Linejob";
import Skillsection from './../components/Home/Skillsection';
import Projectsection from './../components/Home/Projectsection';
import Contactsection from './../components/Home/Contactsection';
import { HOME_PROJECT_IDS } from './lib/homeConfig';
import { HomeSkeleton } from '../components/Skeletons/PageSkeletons';





// initialProjects / initialHomedata มาจาก server (home/page.jsx)
// ทำให้ HTML แรกมีเนื้อหาครบ ถ้าไม่มีค่อย fetch ฝั่ง client
export default function HomeClient({ initialProjects, initialHomedata }) {
const hasInitialData = Boolean(initialHomedata)
const [loading, setLoading] = useState(!hasInitialData)
  const [Homedata, setHomedata] = useState(initialHomedata ?? null);
  const [projects, setProjects] = useState(initialProjects ?? []);
useEffect(() => {
  if (hasInitialData) return

  async function fetchAllData() {
    try {
      setLoading(true)

      const [projectsResponse, homelandResponse] = await Promise.all([
        fetch("/api/projects", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ids: HOME_PROJECT_IDS,
          }),
        }),

        fetch("/api/homeland",
        ),
      ])

      const [projectsResult, homelandResult] = await Promise.all([
        projectsResponse.json(),
        homelandResponse.json(),
      ])

      if (!projectsResponse.ok) {
        throw new Error(
          projectsResult.message ||
          `Projects API Error: ${projectsResponse.status}`
        )
      }

      if (!homelandResponse.ok) {
        throw new Error(
          homelandResult.message ||
          `Homeland API Error: ${homelandResponse.status}`
        )
      }

      setProjects(projectsResult.data ?? [])
      setHomedata(homelandResult)

    } catch (error) {
      console.error("fetchAllData:", error)
    } finally {
      setLoading(false)
    }
  }

  fetchAllData()
}, [hasInitialData])

if (loading) return <HomeSkeleton />


  return (
    <>
      <HeroSection />
      <Linejob />
      <ShowreelSection data={Homedata?.data} />
      <Skillsection data={Homedata?.data.skills} />
      <Projectsection data={projects}/>
      <Contactsection />




    </>
  );
}
