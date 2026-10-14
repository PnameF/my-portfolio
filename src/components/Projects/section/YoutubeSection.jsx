import React from 'react'
import YouTubeEmbed from '../../YoutubeEmbed'

function YoutubeSection({section}) {
  return (
    <>
    {section.Videos?.map((sections , index)=>(
    <section key={index} className="py-8 mx-20">
      <YouTubeEmbed video={sections.url} title={sections.title} />
    </section>
    ))}
    </>
  )
}

export default YoutubeSection
