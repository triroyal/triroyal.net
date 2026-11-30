import React from "react"
import PropTypes from "prop-types"
import aboutImg from "@images/about.webp"
import about800 from "@images/about-800.webp"
import contactImg from "@images/contact.webp"
import contact800 from "@images/contact-800.webp"
import headerImg from "@images/header.png"
import projectsImg from "@images/projects.webp"
import projects800 from "@images/projects-800.webp"
import servicesImg from "@images/services.webp"
import services800 from "@images/services-800.webp"

// Page banners are 1200x450 with an 800px copy for phones. width/height
// reserve the space before the file arrives so the page doesn't jump.
const banner = (src, small) => ({
  src,
  srcSet: `${small} 800w, ${src} 1200w`,
  sizes: "(max-width: 1200px) 100vw, 1200px",
  width: 1200,
  height: 450,
})

const imageMap = {
  about: banner(aboutImg, about800),
  contact: banner(contactImg, contact800),
  header: { src: headerImg, width: 700, height: 104 },
  projects: banner(projectsImg, projects800),
  services: banner(servicesImg, services800),
}

// priority marks the image as the page's main (LCP) image.
const AppImage = ({ name, alt, className, priority }) => {
  const { src, srcSet, sizes, width, height } = imageMap[name]
  return (
    <img
      src={src}
      srcSet={srcSet}
      sizes={sizes}
      width={width}
      height={height}
      className={className}
      alt={alt}
      fetchpriority={priority ? "high" : undefined}
    />
  )
}

AppImage.propTypes = {
  name: PropTypes.oneOf(Object.keys(imageMap)).isRequired,
  alt: PropTypes.string.isRequired,
  className: PropTypes.string,
  priority: PropTypes.bool,
}

export default AppImage
