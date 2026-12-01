import { PublishedVideo, StudentParticipant } from '../types/classroom';

export function isVideoVisibleToStudent(
  video: PublishedVideo,
  student: StudentParticipant | undefined
): boolean {
  if (video.status !== 'published') return false;

  const tier = student?.accessTier ?? 'paid';
  const audience = video.audienceType ?? 'all';

  if (audience === 'selected-students') {
    if (!student) return false;
    return (video.targetStudentIds ?? []).includes(student.id);
  }

  if (audience === 'free-preview') {
    return true;
  }

  if (audience === 'paid-only') {
    if (tier === 'paid') return true;
    return Boolean(video.allowFreePreview);
  }

  // audience === 'all'
  if (tier === 'paid') return true;
  return video.allowFreePreview !== false;
}

export function getVideoAudienceLabel(
  video: PublishedVideo,
  students: StudentParticipant[] = []
): string {
  const audience = video.audienceType ?? 'all';
  if (audience === 'selected-students') {
    const count = video.targetStudentIds?.length ?? 0;
    if (count === 1 && students.length > 0) {
      const target = students.find((s) => s.id === video.targetStudentIds?.[0]);
      if (target) return `For ${target.name}`;
    }
    return `${count} Selected Student${count === 1 ? '' : 's'}`;
  }
  if (audience === 'free-preview') {
    return 'Free Preview';
  }
  if (audience === 'paid-only') {
    return video.allowFreePreview ? 'Enrolled + Preview' : 'Paid Course Only';
  }
  return video.allowFreePreview === false ? 'Enrolled Students' : 'All + Free Preview';
}
