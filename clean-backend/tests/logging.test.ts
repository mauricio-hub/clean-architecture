import { Repository } from '.../logging';

describe('UserRepository', () => {
  let repo: Repository;

  beforeEach(() => {
    repo = new Repository();
  });

  describe('save', () => {
    it('should save a user', () => {
      const user = { id: '123', name: 'Alice' };
      repo.save(user);
      expect(repo.get('123')).toBe(user);
    });
  });

  describe('get', () => {
    it('should retrieve a user by ID', () => {
      const user = { id: '123', name: 'Alice' };
      repo.save(user);
      expect(repo.get('123')).toBe(user);
    });
  });

  describe('delete', () => {
    it('should remove a user by ID', () => {
      const user = { id: '123', name: 'Alice' };
      repo.save(user);
      repo.delete('123');
      expect(repo.get('123')).toBeUndefined();
    });
  });
});