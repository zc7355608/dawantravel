// 统一响应
export interface ApiResult<T> {
  code: number;
  message: string;
  data: T;
}

export interface PageResult<T> {
  total: number;
  current: number;
  size: number;
  records: T[];
}

// 用户
export interface UserVO {
  id: number;
  username: string;
  email: string;
  nickname: string;
  avatar: string;
  role: 0 | 1;
  createTime?: string;
}
export interface LoginVO {
  token: string;
  user: UserVO;
}

// 城市
export interface CityVO {
  id: number;
  name: string;
  description?: string;
  coverImage?: string;
  sortOrder?: number;
  hotSpots?: SpotVO[];
}

// 标签
export interface TagVO {
  id: number;
  name: string;
}

// 景点
export interface SpotVO {
  id: number;
  name: string;
  cityId: number;
  cityName?: string;
  address?: string;
  description?: string;
  coverImage?: string;
  images?: string[];
  category?: string;
  openingHours?: string;
  ticketPrice?: number;
  suggestedDuration?: string;
  transportation?: string;
  avgRating?: number;
  ratingCount?: number;
  favoriteCount?: number;
  viewCount?: number;
  status?: number;
  tags?: TagVO[];
  favorited?: boolean;
}

// 评分/评论
export interface RatingVO {
  id: number;
  userId: number;
  username?: string;
  nickname?: string;
  avatar?: string;
  spotId: number;
  rating: number;
  review?: string;
  createTime?: string;
}

// 行程
export interface DayPlan {
  day: number;
  theme: string;
  spots: SpotVO[];
}
export interface PlanVO {
  id: number;
  userId: number;
  cityId: number;
  cityName?: string;
  title: string;
  days: number;
  dayPlans: DayPlan[];
}

// 后台
export interface DashboardVO {
  spotCount: number;
  cityCount: number;
  userCount: number;
  commentCount: number;
  favoriteCount: number;
  ratingCount: number;
  viewCount: number;
  visitTrend7d: { date: string; count: number }[];
  topSpots: {
    id: number; name: string; avgRating: number; favoriteCount: number; viewCount: number; coverImage: string;
  }[];
}
export interface CommentVO {
  id: number;
  userId: number;
  username?: string;
  nickname?: string;
  avatar?: string;
  spotId: number;
  spotName?: string;
  rating: number;
  review: string;
  createTime?: string;
}
