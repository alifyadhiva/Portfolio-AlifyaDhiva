# Alifya Dhiva | Portfolio

Personal portfolio of **Alifya Dhiva**, Geologist and Data Engineer. It shows data engineering, machine learning and GIS projects, work experience, certificates and a CV viewer. The home page is a scroll-driven walk around a procedural 3D open-pit block (three.js).

Live site: https://alifyadhiva.vercel.app

## Tech stack
- Next.js 16 (App Router, static export), React 19, TypeScript
- three.js for the 3D block, generated in code (no model files)
- Plain CSS design system (no UI framework), lucide-react icons

## Getting started
```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static site in /out
```

## Deployment
Deployed on Vercel. Import the repository; the Next.js preset is detected automatically.

## Structure
```
src/app         pages and global styles
src/components  UI sections
src/stage       3D block, two-tone backdrop and scroll-driven camera
src/data        site, project and certificate content
public          images, certificates and CV
```

## License
Content, images and certificates are personal and not licensed for reuse.
