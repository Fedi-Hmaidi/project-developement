const { Review, Enrollment, Course, User } = require('../models');

// Leave or update a review for a course (Kid only)
const createReview = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { rating, comment } = req.body;
    const kidId = req.user.id;

    // Validate rating
    const parsedRating = parseInt(rating);
    if (isNaN(parsedRating) || parsedRating < 1 || parsedRating > 5) {
      return res.status(400).json({ error: 'Rating must be an integer between 1 and 5' });
    }

    // Verify enrollment
    const enrollment = await Enrollment.findOne({
      where: { kid_id: kidId, course_id: courseId, parent_approval_status: 'approved' }
    });

    if (!enrollment) {
      return res.status(403).json({ error: 'You must be enrolled and approved in this course to leave a review.' });
    }

    // Find or create review
    const [review, created] = await Review.findOrCreate({
      where: { kid_id: kidId, course_id: courseId },
      defaults: {
        rating: parsedRating,
        comment: comment || null
      }
    });

    if (!created) {
      review.rating = parsedRating;
      review.comment = comment || null;
      await review.save();
    }

    const reviewResponse = await Review.findByPk(review.id, {
      include: [{ model: User, as: 'Kid', attributes: ['id', 'first_name', 'last_name', 'username', 'avatar'] }]
    });

    return res.json({
      message: created ? 'Review submitted successfully' : 'Review updated successfully',
      review: reviewResponse
    });
  } catch (error) {
    console.error('createReview error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Get reviews for a course (Publicly accessible)
const getCourseReviews = async (req, res) => {
  try {
    const { courseId } = req.params;

    const course = await Course.findByPk(courseId);
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    const reviews = await Review.findAll({
      where: { course_id: courseId },
      include: [{ model: User, as: 'Kid', attributes: ['id', 'first_name', 'last_name', 'username', 'avatar'] }],
      order: [['created_at', 'DESC']]
    });

    return res.json(reviews);
  } catch (error) {
    console.error('getCourseReviews error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  createReview,
  getCourseReviews
};
