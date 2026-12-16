package com.dawantravel.service;

import com.dawantravel.vo.CommentVO;
import com.dawantravel.vo.DashboardVO;

import java.util.List;

public interface AdminService {
    DashboardVO dashboard();
    List<CommentVO> listAllComments();
    void deleteComment(Long id);
}
