import React, { useState, useEffect } from 'react';
import { MessageSquare, Send, Trash2, ShieldAlert } from 'lucide-react';
import { useFirestore } from '../../hooks/useFirestore';
import { useAuth } from '../../context/AuthContext';
import { useAI } from '../../hooks/useAI';
import { useLanguage } from '../../context/LanguageContext';

const CommentsSection = ({ targetId, targetType = 'news' }) => {
  const { currentUser } = useAuth();
  const { t } = useLanguage();
  const { data: comments, subscribeToDocs, addDocument, deleteDocument } = useFirestore('comments');
  const { moderateContent } = useAI();
  
  const [newComment, setNewComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const unsubscribe = subscribeToDocs(
      [
        { field: 'targetId', operator: '==', value: targetId },
        { field: 'targetType', operator: '==', value: targetType }
      ],
      [{ field: 'createdAt', direction: 'desc' }]
    );
    return () => unsubscribe();
  }, [targetId, targetType, subscribeToDocs]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim() || !currentUser) return;
    
    setIsSubmitting(true);
    setError(null);
    
    try {
      // AI Moderation before posting
      const moderationResult = await moderateContent(newComment);
      
      if (!moderationResult.isApproved) {
        setError(t('commentRejected', 'Your comment was flagged for inappropriate content.'));
        setIsSubmitting(false);
        return;
      }
      
      await addDocument({
        targetId,
        targetType,
        text: newComment.trim(),
        userId: currentUser.uid,
        userName: currentUser.name || 'Anonymous',
        userRole: currentUser.role || 'member',
        userPhotoUrl: currentUser.photoURL || null
      });
      
      setNewComment('');
    } catch (err) {
      console.error(err);
      setError(t('commentError', 'Failed to post comment.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (commentId) => {
    if (window.confirm(t('confirmDelete', 'Are you sure you want to delete this comment?'))) {
      await deleteDocument(commentId);
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return '';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return new Intl.DateTimeFormat('default', { 
      year: 'numeric', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit'
    }).format(date);
  };

  return (
    <div className="mt-12 bg-[#FFFDF7]/5 border border-[#FFFDF7]/10 rounded-2xl p-6">
      <h3 className="text-xl font-bold text-[#FFF8EC] mb-6 flex items-center gap-2">
        <MessageSquare className="w-5 h-5 text-[#B4552D]" />
        {t('comments', 'Comments')} ({comments.length})
      </h3>

      {/* Comment Form */}
      {currentUser ? (
        <form onSubmit={handleSubmit} className="mb-8">
          <div className="flex gap-4">
            <div className="w-10 h-10 rounded-full bg-[#2B2118]/50 flex items-center justify-center border border-[#B4552D]/30 overflow-hidden flex-shrink-0">
              {currentUser.photoURL ? (
                <img src={currentUser.photoURL} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <span className="text-[#C99B2F] font-bold uppercase">{currentUser.name?.charAt(0) || 'U'}</span>
              )}
            </div>
            <div className="flex-1 relative">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder={t('writeComment', 'Write a comment...')}
                className="w-full bg-[#17110C]/20 border border-[#FFFDF7]/10 rounded-xl p-3 text-[#FFF8EC] placeholder-[#6B5D4F] focus:outline-none focus:border-[#B4552D] focus:ring-1 focus:ring-[#B4552D] resize-none"
                rows="3"
                disabled={isSubmitting}
              />
              <button
                type="submit"
                disabled={!newComment.trim() || isSubmitting}
                className="absolute bottom-3 right-3 p-2 bg-gradient-to-r from-[#B4552D] to-[#1E4D3B] text-[#FFF8EC] rounded-lg disabled:opacity-50 hover:scale-105 transition-transform rtl:right-auto rtl:left-3"
              >
                <Send className="w-4 h-4 rtl:rotate-180" />
              </button>
            </div>
          </div>
          {error && (
            <div className="mt-2 text-[#C99B2F] text-sm flex items-center gap-1 ml-14 rtl:ml-0 rtl:mr-14">
              <ShieldAlert className="w-4 h-4" /> {error}
            </div>
          )}
        </form>
      ) : (
        <div className="mb-8 p-4 bg-[#17110C]/20 rounded-xl text-center border border-[#FFFDF7]/5">
          <p className="text-[#A08B6D]">{t('loginToComment', 'Please log in to join the conversation.')}</p>
        </div>
      )}

      {/* Comments List */}
      <div className="space-y-6">
        {comments.map((comment) => (
          <div key={comment.id} className="flex gap-4">
            <div className="w-10 h-10 rounded-full bg-[#2B2118] flex items-center justify-center overflow-hidden flex-shrink-0">
              {comment.userPhotoUrl ? (
                <img src={comment.userPhotoUrl} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <span className="text-[#A08B6D] font-bold uppercase">{comment.userName?.charAt(0) || 'U'}</span>
              )}
            </div>
            <div className="flex-1">
              <div className="bg-[#17110C]/20 border border-[#FFFDF7]/5 rounded-2xl rounded-tl-none p-4 rtl:rounded-tl-2xl rtl:rounded-tr-none">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <span className="font-bold text-[#FFF8EC] mr-2">{comment.userName}</span>
                    {comment.userRole === 'president' && (
                      <span className="text-[10px] bg-[#B4552D]/20 text-[#C99B2F] px-2 py-0.5 rounded-full border border-[#B4552D]/30">Admin</span>
                    )}
                    {comment.userRole === 'teacher' && (
                      <span className="text-[10px] bg-[#1E4D3B]/20 text-[#2E6B4F] px-2 py-0.5 rounded-full border border-[#1E4D3B]/30">Instructor</span>
                    )}
                  </div>
                  {(currentUser?.uid === comment.userId || currentUser?.role === 'president') && (
                    <button 
                      onClick={() => handleDelete(comment.id)}
                      className="text-[#6B5D4F] hover:text-[#C99B2F] transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <p className="text-[#D9B98A] whitespace-pre-wrap text-sm leading-relaxed">{comment.text}</p>
              </div>
              <div className="mt-1 ml-2 text-xs text-[#6B5D4F] flex gap-4 rtl:ml-0 rtl:mr-2">
                <span>{formatDate(comment.createdAt)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CommentsSection;
