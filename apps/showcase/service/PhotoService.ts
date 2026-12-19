export interface Photo {
  itemImageSrc: string
  thumbnailImageSrc: string
  alt: string
  title: string
}

export const PhotoService = {
  getData(): Photo[] {
    return [
      {
        itemImageSrc: 'https://picsum.photos/seed/galleria-galleria1/800/600',
        thumbnailImageSrc: 'https://picsum.photos/seed/galleria-galleria1/120/90',
        alt: 'Description for Image 1',
        title: 'Title 1',
      },
      {
        itemImageSrc: 'https://picsum.photos/seed/galleria-galleria2/800/600',
        thumbnailImageSrc: 'https://picsum.photos/seed/galleria-galleria2/120/90',
        alt: 'Description for Image 2',
        title: 'Title 2',
      },
      {
        itemImageSrc: 'https://picsum.photos/seed/galleria-galleria3/800/600',
        thumbnailImageSrc: 'https://picsum.photos/seed/galleria-galleria3/120/90',
        alt: 'Description for Image 3',
        title: 'Title 3',
      },
      {
        itemImageSrc: 'https://picsum.photos/seed/galleria-galleria4/800/600',
        thumbnailImageSrc: 'https://picsum.photos/seed/galleria-galleria4/120/90',
        alt: 'Description for Image 4',
        title: 'Title 4',
      },
      {
        itemImageSrc: 'https://picsum.photos/seed/galleria-galleria5/800/600',
        thumbnailImageSrc: 'https://picsum.photos/seed/galleria-galleria5/120/90',
        alt: 'Description for Image 5',
        title: 'Title 5',
      },
      {
        itemImageSrc: 'https://picsum.photos/seed/galleria-galleria6/800/600',
        thumbnailImageSrc: 'https://picsum.photos/seed/galleria-galleria6/120/90',
        alt: 'Description for Image 6',
        title: 'Title 6',
      },
      {
        itemImageSrc: 'https://picsum.photos/seed/galleria-galleria7/800/600',
        thumbnailImageSrc: 'https://picsum.photos/seed/galleria-galleria7/120/90',
        alt: 'Description for Image 7',
        title: 'Title 7',
      },
      {
        itemImageSrc: 'https://picsum.photos/seed/galleria-galleria8/800/600',
        thumbnailImageSrc: 'https://picsum.photos/seed/galleria-galleria8/120/90',
        alt: 'Description for Image 8',
        title: 'Title 8',
      },
      {
        itemImageSrc: 'https://picsum.photos/seed/galleria-galleria9/800/600',
        thumbnailImageSrc: 'https://picsum.photos/seed/galleria-galleria9/120/90',
        alt: 'Description for Image 9',
        title: 'Title 9',
      },
      {
        itemImageSrc: 'https://picsum.photos/seed/galleria-galleria10/800/600',
        thumbnailImageSrc: 'https://picsum.photos/seed/galleria-galleria10/120/90',
        alt: 'Description for Image 10',
        title: 'Title 10',
      },
      {
        itemImageSrc: 'https://picsum.photos/seed/galleria-galleria11/800/600',
        thumbnailImageSrc: 'https://picsum.photos/seed/galleria-galleria11/120/90',
        alt: 'Description for Image 11',
        title: 'Title 11',
      },
      {
        itemImageSrc: 'https://picsum.photos/seed/galleria-galleria12/800/600',
        thumbnailImageSrc: 'https://picsum.photos/seed/galleria-galleria12/120/90',
        alt: 'Description for Image 12',
        title: 'Title 12',
      },
      {
        itemImageSrc: 'https://picsum.photos/seed/galleria-galleria13/800/600',
        thumbnailImageSrc: 'https://picsum.photos/seed/galleria-galleria13/120/90',
        alt: 'Description for Image 13',
        title: 'Title 13',
      },
      {
        itemImageSrc: 'https://picsum.photos/seed/galleria-galleria14/800/600',
        thumbnailImageSrc: 'https://picsum.photos/seed/galleria-galleria14/120/90',
        alt: 'Description for Image 14',
        title: 'Title 14',
      },
      {
        itemImageSrc: 'https://picsum.photos/seed/galleria-galleria15/800/600',
        thumbnailImageSrc: 'https://picsum.photos/seed/galleria-galleria15/120/90',
        alt: 'Description for Image 15',
        title: 'Title 15',
      },
    ]
  },

  getImages() {
    return Promise.resolve(this.getData())
  },
}
